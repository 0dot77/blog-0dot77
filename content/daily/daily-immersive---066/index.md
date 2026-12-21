---
title: Daily Immersive - 066
summary: ""
tags: ["visionos", "arkit", "coreml", "dailyimmersive"]
date: 2026-12-21
cover:
  image: "d-261221.jpeg"
  alt: ""
fmContentType: daily_post
---
## Work Structure

1. iPhone(ARKit)과 Vision Pro의 공간 정렬
2. 아이폰 사진 보관함이 열리고, 사진을 고르면 손끝으로 바로 집을 수 있음
3. 집은 사진은 작은 입자로 흩어져 손끝을 따라옴
4. 손을 놓으면 방 안에 사진이 펼쳐지고, Mac이 계산한 깊이가 자동으로 입혀짐
5. 사진을 향해 손바닥을 펼치면 입자가 손에 모였다가 다시 아이폰으로 돌아감

---

## JUST DO IT 
> 모르거나 헷갈리는 것을 정리하며 나아가기 

- 영감
  - X에서 본 3D 가우시안 스플래팅 + 아이폰 AR 데모를 분석해서 직접 만들어 보기
- 기기 셋이 역할을 나눔
  - iPhone: ARKit 공간 정렬, 사진 선택
  - MacBook Pro: Core ML, Apple ML-SHARP로 깊이 계산
  - Vision Pro: 손 추적, 입자 렌더링
  - 연결은 로컬 TCP와 MultipeerConnectivity
- 전체 가우시안 스플래팅 렌더링은 아님
  - 가우시안 약 118만 개에서 뽑은 깊이를 입자 약 3.7만 개에 입힘
- 처리 지연
  - Mac에 모델을 미리 올려 둠
  - 1280×960 사진을 보내고 깊이를 받기까지 3회 평균 3.62초 (보관함 로딩 제외)
- 펼친 사진의 깜빡임
  - 입자 하나하나의 움직임과 겹쳐 그리기를 없앰
  - 시뮬레이터 고정 시점에서 화면 변화량 약 94% 줄어듦

---

## Result

[Daily Immersive - 066, Photos into Space by Hand](https://youtu.be/mA6KYuaZuP0)

---

## One Line Summary

사진 한 장을 손으로 꺼내고, 펼치고, 다시 넣는 흐름은 만들었음. 전체 스플래팅 대신 깊이만 입자에 입혀 가볍게 감.
