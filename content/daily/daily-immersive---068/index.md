---
title: Daily Immersive - 068
summary: ""
tags: ["visionos", "realitykit", "wiz", "dailyimmersive"]
date: 2026-12-23
cover:
  image: "d-261223.jpeg"
  alt: ""
fmContentType: daily_post
---
## Work Structure

1. 물건을 MacBook 화면 맨 위에 대면 True Tone 센서가 색을 읽음 (카메라 안 씀)
2. Mac의 허브가 그 색을 Vision Pro로 보냄
3. 스캔해 둔 방 전체가 그 색의 그림으로 바뀜 (잉크 선, 연필 결)
4. 검지를 세우면 그림이 가루로 부서져 손끝에 빛의 공으로 모임
5. 그 손가락으로 조명을 가리키면 색이 날아가고, 닿는 순간 WiZ 조명이 켜짐

---

## JUST DO IT 
> 모르거나 헷갈리는 것을 정리하며 나아가기 

- 하고 싶었던 것
  - 물건의 색을 읽어 방의 조명으로 옮기기
- 색 읽기
  - 화면을 흰색과 검은색으로 바꿔 가며 반사광을 읽고 방의 빛을 뺌
  - macOS 비공개 API를 써서 업데이트로 막힐 수 있음
  - 측정 방식은 Cody Collier의 [nocamera](https://github.com/os6/nocamera)(MIT)에서 가져옴
- 조명 색
  - 차분한 색을 그대로 빛으로 바꾸면 거의 흰빛이 돼서, 색조는 두고 채도를 끝까지 올림
- 방을 그림으로
  - visionOS의 RealityKit이 직접 쓴 Metal 표면 셰이더를 받지 않아 노드 그래프로 만듦

---

## Result
[Daily Immersive - 068, Color Flow](https://youtu.be/iCh-jWGOGQg)

---

## One Line Summary

물건의 색이 방 전체를 칠하고, 손끝을 거쳐 조명까지 옮겨가는 흐름을 만들었음.
