---
title: "Quest Live 제작기: 실행 중인 Quest 앱을 Godot에서 바로 고치기"
date: "2026-12-22"
description: "Mac의 Godot 에디터에서 고친 씬과 코드를 실행 중인 Quest 앱에 보내는 오픈소스 플러그인"
tags: ["godot", "quest3"]
---

![Quest Live](/blog/images/quest-live-thumbnail.png)

[Quest Live](https://github.com/0dot77/godot-quest-live)라는 Godot 오픈소스 플러그인을 만들었다. Mac의 Godot에서 씬과 코드를 고치면 Quest에서 실행 중인 앱에 바로 반영된다. 헤드셋을 벗거나 APK를 매번 다시 설치하지 않으려고 만들었다.

환경은 Godot 4.8, Apple Silicon macOS, Quest 3다. 라이선스는 MIT. 코드는 AI 에이전트(Codex, Claude)와 함께 작성했고, 스토어에도 AI 사용을 적었다.

## 다시 설치하지 않고 바꿀 수 있는 것

- 위치, 회전, 크기
- 재질, 조명, 텍스트
- GDScript
- 노드 추가와 삭제
- GLB 모델과 텍스처
- 저장할 때 자동 리로드

씬을 다시 불러와도 일반 스크립트 변수는 값이 유지된다. 배열, 딕셔너리, 객체, `@export` 필드, 밑줄로 시작하는 필드는 자동 복원에서 빠진다. 전송이 끊기면 끊긴 곳부터 이어받는다.

<img src="/blog/images/quest-live-dock-ko.png" width="300" alt="Godot 에디터의 Quest Live 도크" />

## 만들면서 부딪힌 두 가지

**움직임이 끊겼다.** 200ms마다 연결을 새로 만들고 있었다. 연결을 유지하고 초당 30번 보내면서 45ms 보간하는 방식으로 바꿨다. 4초짜리 테스트에서 120번의 변경 모두 적용 응답을 받았다.

**손 추적이 컨트롤러 감지를 가렸다.** 컨트롤러를 먼저 확인하고, 내려놓으면 손으로 자동 전환하게 했다.

## 측정한 것

Quest 3에서 씬을 10번 연속으로 교체했다. 10번 모두 성공했고 APK 재설치는 없었다. 앱이 적용했다고 답할 때까지 걸린 시간의 중앙값은 227ms였다(일부러 연결을 끊은 1번은 제외). 화면 지연 시간은 아니다. 화면에 보이기까지의 시간은 포함되지 않았다.

## Quest Live Spatial

같은 저장소에 있는 선택형 플러그인 Quest Live Spatial 0.3.0이다.

- 스캔한 방을 에디터로 가져온다(정점 90,904개, 삼각형 183,068개)
- 헤드셋에서 옮긴 큐브 위치가 에디터에 반영된다(9번 중 9번)
- 헤드셋, 양손, 컨트롤러를 에디터에 실시간으로 표시한다

## 한계

- Android 권한과 네이티브 플러그인을 바꾸면 다시 빌드해야 한다.
- Mac에서 바로 보는 VR Preview는 실험 기능이다. 종료할 때 멈출 수 있다.
- 무선 ADB(Android 디버깅 연결)는 암호화되지 않는다. 믿을 수 있는 Wi-Fi에서만 써야 한다.
- 실제 방과의 정렬 정확도, 절전 후 복귀, 깊이 가림은 아직 확인하지 못했다.

## 하루의 흐름

12월 22일, 한국 시간.

- 00:10 첫 버전과 저장소
- 13:34 Quest 3 실기기 연결
- 13:44 움직임 개선
- 14:50 v1.0.0
- 14:55 GitHub 공개
- 15:12 Godot Asset Store 제출
- 15:22 Spatial 개발 시작
- 16:39 무선 ADB
- 17:50 스캔한 방 가져오기 성공
- 18:31 손과 컨트롤러 추적 확인
- 18:36 스토어에 1.1.0 제출

## 지금 상태

GitHub 릴리스는 [v1.0.0](https://github.com/0dot77/godot-quest-live/releases/tag/v1.0.0) 하나이고, Spatial과 무선 ADB는 여기에 들어 있지 않다. 1.1.0은 저장소에 개발 버전으로 있다. 스토어 제출은 12월 22일 18:36 기준으로 심사 대기 중이다.

측정 조건은 [compatibility.md](https://github.com/0dot77/godot-quest-live/blob/main/docs/compatibility.md), Spatial 설명은 [scene-mesh.md](https://github.com/0dot77/godot-quest-live/blob/main/docs/scene-mesh.md)에 있다.
