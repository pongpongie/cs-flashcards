# CS Flashcards

CS 면접 질문을 30초 안에 답하는 연습을 하는 flash card 웹 앱입니다. backend 없이 동작하고, 폰 홈 화면에 추가하면 오프라인에서도 열립니다.

## 동작 방식

- 질문을 보고 30초 안에 답을 떠올린 뒤 「답 보기」를 누르고 맞음/틀림을 스스로 표시합니다.
- 채점은 버튼, 카드 밀기(오른쪽 맞음, 왼쪽 틀림), 화살표 키 중 하나로 합니다. 「되돌리기」로 직전 채점을 취소할 수 있습니다.
- 맞으면 복습 간격이 1일, 3일, 7일, 14일, 30일 순서로 늘어납니다.
- 틀리거나 30초를 넘기면 첫 단계로 돌아가 다음 날 다시 표시됩니다.
- 새 카드는 하루 10장까지 표시되고, 낮은 난이도부터 나옵니다.
- 복습 기록은 브라우저 localStorage에 저장됩니다. 설정 화면에서 JSON으로 내보내고 가져올 수 있습니다.

## 실행

```bash
npm install
npm run dev        # 개발 서버
npm test           # 테스트
npm run coverage   # coverage 포함 테스트
npm run build      # type check 후 dist/ 생성
```

## 카드 추가

카드는 `cards/level-N.json`에 있습니다. N은 난이도(0 입문, 1 기초, 2 중급, 3 심화)입니다.

```json
{
  "id": "os-036",
  "topic": "os",
  "level": 1,
  "question": "프로세스와 스레드의 차이는?",
  "answer": ["결론 한 문장", "이유 한 문장", "대가 또는 예시 한 문장"]
}
```

`id`는 전체에서 유일해야 합니다. 형식이 틀리면 `npm test`가 실패합니다.

Anki에서 내보낸 탭 구분 텍스트는 아래 명령으로 변환합니다. 기존 `cards/level-N.json`을 덮어씁니다.

```bash
npm run import:anki -- path/to/anki-export.txt
```

## 구조

```
cards/            카드 데이터
src/domain/       복습 간격 계산, 오늘 볼 카드 선정 (순수 함수)
src/storage/      localStorage 읽기와 쓰기
src/features/     화면 4개 (홈, 복습, 결과, 설정)
```

## 배포

`main`에 push하면 GitHub Actions가 테스트와 빌드를 거쳐 GitHub Pages에 배포합니다. 저장소 Settings의 Pages에서 Source를 GitHub Actions로 지정해야 합니다.
