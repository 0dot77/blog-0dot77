---
title: Daily Immersive - 078
summary: ""
tags: ["visionos", "dailyimmersive"]
date: 2027-01-01
cover:
  image: "d-270101.jpeg"
  alt: ""
fmContentType: daily_post
---
## Work Structure

1. Apple Vision Pro 공간에 띄운 6개 기본 단어(고래, 여우, 펭귄, 새, 버섯, 나비) 중 하나를 핀치로 골라 손목 위에 배치함
2. watchOS에서 Apple Watch Digital Crown의 0~16 단계 값과 기울기를 로컬 Wi-Fi에서 HTTP로 Apple Vision Pro에 전달함
3. Vision Pro가 손목 위치를 추적하고, 전달받은 단계 값에 맞춰 글자의 획이 입자로 흩어졌다가 다시 입체로 모이도록 구현함
4. 크라운을 돌리는 쪽 손이 워치를 가리면 마지막 안정 위치와 크기를 유지하고, 추적이 복구되면 새 위치로 부드럽게 따라가도록 처리함

---

## JUST DO IT

단어가 입체로 바뀐 결과만 보여 주는 대신, 글자에 생명을 불어넣는 과정을 손으로 직접 조절하고 되감아 보고 싶었음. Apple Vision Pro로 손목 위 입자를 그리면서 Apple Watch Digital Crown을 물리 다이얼로 연결하는 데 집중함.

- 0~16 단계 값으로 정방향과 되감기 제어
  - watchOS가 Digital Crown 회전량을 0~16 단계 값으로 나누어 기울기 정보와 함께 로컬 Wi-Fi에서 HTTP로 Vision Pro에 보냄
  - 현재 단계에 맞춰 각 입자의 위치를 정함. 크라운을 반대로 감아 단계 값이 내려가면 입체 형태가 다시 흩어지며 원래 글자로 되돌아옴
- 크라운을 돌리는 손이 워치를 가릴 때의 위치 유지
  - Digital Crown을 돌릴 때 반대쪽 손이 워치와 손목을 가릴 수 있음
  - 이때 손목 추적이 끊기면 마지막으로 안정적이었던 위치와 크기를 그대로 유지하고, 가림이 풀려 추적이 복구되면 현재 위치로 부드럽게 따라가도록 처리함
- 이번 구현의 한계
  - 크라운을 돌리는 손이 워치를 완전히 가리고 있는 동안에는 손목이 실제로 얼마나 움직였는지 알 수 없어, 추적이 복구될 때까지 마지막 자리에 머무는 한계가 있음
  - 이번 영상에서는 미리 입자 데이터를 만든 기본 단어 여섯 개를 사용함. 별도 자유 입력 모드에서 다른 단어가 어떻게 만들어지는지는 이번 촬영에서 확인하지 않음

---

## Result

[Daily Immersive - 078, Wrist Genesis — 워치 크라운을 돌리면 한글이 입체가 된다](https://youtu.be/pVrmq8LFAp4)

Apple Vision Pro 공간에서 단어를 핀치로 고르면 손목 위로 한글이 떠오름. Apple Watch Digital Crown을 천천히 돌리자 획이 잘게 흩어져 입체 고래로 뭉치고, ‘새’ 한 글자에서는 양옆으로 날개가 펼쳐짐.

크라운을 반대로 돌리면 단계 값이 내려가며 입체가 다시 풀림. 빨간 버섯이 원래 글자로 돌아오고, 파란 날개도 흩어지며 ‘나비’ 두 글자로 되돌아오는 흐름을 확인함.

---

## One Line Summary

Apple Watch Digital Crown의 0~16 단계 값을 Vision Pro와 연동해, 손목 위 한글이 3D 입자로 흩어지고 다시 글자로 되감기는 과정을 직접 조작해 봤음.
