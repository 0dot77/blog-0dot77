---
title: Daily Immersive - 065
summary: ""
tags: ["threejs", "strudel", "visionos", "dailyimmersive"]
date: 2026-12-20
cover:
  image: "d-261220.jpeg"
  alt: ""
fmContentType: daily_post
---
## Work Structure

1. 빛 구슬을 바라보고 핀치한 채 말하기, 다시 핀치하면 전송
2. 인식된 문장을 브리지가 코딩 에이전트(Antigravity)에 전달
3. 에이전트가 `visuals.js`, `music.js`를 직접 수정
4. 새로고침 없이 three.js 조명색·도형과 Strudel 템포·패턴이 바뀜
5. Strudel의 저음·고음 크기를 장면에 전달해 소리에 맞춰 반응

---

## JUST DO IT 
> 모르거나 헷갈리는 것을 정리하며 나아가기 

- 영감
  - Google Gemini Live 시연 영상
- 음성 인식 경로 두 가지
  - 브라우저 `webkitSpeechRecognition`
  - 녹음 후 Mac에서 whisper.cpp (large-v3-turbo)
- HTTP에서는 음성 API가 잡히지 않음
  - HTTPS로 열도록 안내 추가
- VR에서는 화면용 블룸을 쓸 수 없음
  - 밝은 물체마다 은은한 빛 껍질을 하나씩 씌워 번짐을 흉내 냄
- 버전 흐름
  - v1 음악·시각 연동 → v2 에이전트 연결 → v3 HTTPS 안내·로컬 받아쓰기 → v4 시선을 따라오는 코드 패널 → v4.2 마이크 구슬 → v4.8 환경맵·VR 빛 번짐
- Vision Pro에서 확인하고 촬영

---

## Result

[Daily Immersive - 065, Christmas Village by Voice](https://youtu.be/-ZnxaioOrXg)

---

## One Line Summary

말 한마디로 장면과 음악이 같이 바뀌는 흐름은 만들었음. VR 표현의 빈 곳은 우회해서 채워야 함.
