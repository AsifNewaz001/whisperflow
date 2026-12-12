#!/usr/bin/env python3
"""Generates the prototype's sample voice clips with Gemini text-to-speech (voice: Sulafat).

The fillers and changes of mind in each script are deliberate: they are what WhisperFlow cleans up.
Each clip is transcribed back with a Gemini text model and printed, so a wrong or missing word is
caught before the clip ships.

Run:  GEMINI_API_KEY=... python3 scripts/make_samples.py         (needs macOS afconvert)
"""
import base64
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "samples"
# Tried in order; the next one is used when a model is out of its daily free-tier quota.
TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"]
CHECK_MODELS = ["gemini-3.5-flash", "gemini-2.5-flash"]
VOICE = "Sulafat"
STYLE = "Say this casually, at a normal conversational speed, like a quick voice note to a colleague:"

SAMPLES = {
    "agent-prompt": "Um, okay so, on the checkout page, the promo code field clears itself when you go back from the payment step. Can you keep it in the cart store... actually no, keep it in the URL params, so a refresh keeps it too. And, uh, add a test for it in checkout dot spec dot T S.",
    "slack-update": "Hey, so the deploy is done. Um, everything looks fine, except the search page is a bit slow. I'll look into it after lunch... no wait, after the standup.",
    "support-reply": "Hi Maria, thanks for reaching out. So, your refund was processed on our side yesterday. Refund timing. And if you don't see it by Friday... sorry, by Monday, just reply here and I'll chase it.",
    "demo-followup": "Hi David, great talking today. Uh, quick recap. You want a shared dictionary for your twelve reps, single sign-on is a must, and you'd like to start a pilot in January... actually, February. Calendar link.",
    "crm-note": "Call with Northwind. Uh, David Chen, head of sales. Twelve reps on Mac, three on Windows. Main pain is follow-up emails after calls. Next step, pilot starting February third. Budget is approved.",
    "command-shorter": "Make this shorter, and a bit friendlier.",
    "capture-note": "Remind me to send the pricing deck to Northwind on Thursday, and ask Priya whether they need single sign-on before the pilot.",
}


class DailyQuota(Exception):
    pass


def call(model, body):
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"], "Content-Type": "application/json"},
    )
    for wait in (0, 4, 10, 20, 40):
        time.sleep(wait)
        try:
            return json.load(urllib.request.urlopen(req, timeout=120))
        except urllib.error.HTTPError as e:
            detail = e.read().decode()
            if e.code == 429 and "PerDay" in detail:
                raise DailyQuota(model)
            if e.code not in (429, 500, 503):
                sys.exit(f"{model}: HTTP {e.code} {detail[:200]}")
    sys.exit(f"{model}: still busy after retries")


def call_any(models, body):
    for m in models:
        try:
            return m, call(m, body)
        except DailyQuota:
            continue
    sys.exit(f"all of {models} are out of daily quota")


def speak(text, wav_path):
    model, data = call_any(TTS_MODELS, {
        "contents": [{"parts": [{"text": f"{STYLE}\n\n{text}"}]}],
        "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}},
    })
    part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    raw = base64.b64decode(part["data"])
    if raw[:4] == b"RIFF":
        wav_path.write_bytes(raw)
    else:  # raw 16-bit PCM, e.g. "audio/l16; rate=24000; channels=1"
        rate = int(re.search(r"rate=(\d+)", part["mimeType"]).group(1))
        with wave.open(str(wav_path), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(rate)
            w.writeframes(raw)
    return model


def transcribe(wav_path):
    _, data = call_any(CHECK_MODELS, {"contents": [{"parts": [
        {"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(wav_path.read_bytes()).decode()}},
        {"text": "Transcribe this audio verbatim, including filler words like um and uh. Output only the transcript."},
    ]}]})
    return data["candidates"][0]["content"]["parts"][0]["text"].strip()


def duration(path):
    out = subprocess.run(["afinfo", str(path)], capture_output=True, text=True).stdout
    return float(next(l.split()[2] for l in out.splitlines() if "estimated duration" in l))


def main():
    only = set(sys.argv[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, text in SAMPLES.items():
            if only and name not in only:
                continue
            wav = pathlib.Path(tmp) / f"{name}.wav"
            model = speak(text, wav)
            m4a = OUT / f"{name}.m4a"
            subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", str(wav), str(m4a)], check=True)
            print(f"{name}  {duration(m4a):.1f}s  ({model})\n  script: {text}\n  heard:  {transcribe(wav)}\n")


if __name__ == "__main__":
    main()
