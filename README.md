<div align="center">

# CS Flashcards

**CS 면접 질문을 30초 안에 답하는 연습을 하는 flash card 웹 앱**

질문을 보고 답을 떠올린 뒤 맞았는지 스스로 채점하면,<br/>
맞은 카드는 점점 늦게, 틀린 카드는 다음 날 다시 보여 줍니다.

![version](https://img.shields.io/badge/version-1.0.0-blue)
![react](https://img.shields.io/badge/React-19-61DAFB)
![typescript](https://img.shields.io/badge/TypeScript-7-3178C6)
![vite](https://img.shields.io/badge/Vite-8-646CFF)
![tailwind](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4)
![tests](https://img.shields.io/badge/tests-58%20passed-brightgreen)

[주요 기능](#주요-기능) | [실행](#실행) | [카드 추가](#카드-추가) | [시스템 구조도](#시스템-구조도) | [기술적 의사결정](#기술적-의사결정) | [트러블 슈팅](#트러블-슈팅)

</div>

---

## 프로젝트 소개

CS Flashcards는 CS 면접 질문 207장을 하루 10장씩 나눠 보는 복습 앱입니다. 카드마다 질문 하나와 세 줄짜리 답이 있습니다. 답의 첫 줄은 결론, 둘째 줄은 이유, 셋째 줄은 대가나 예시입니다.

면접에서는 답을 아는 것과 30초 안에 말하는 것이 다릅니다. 그래서 카드마다 30초 제한을 두었고, 시간을 넘겨 답을 열면 맞았더라도 틀린 것으로 기록합니다.

backend가 없습니다. 카드는 저장소의 JSON 파일이고 복습 기록은 브라우저 localStorage에 저장됩니다. 폰 홈 화면에 추가하면 오프라인에서도 열립니다.

| 홈 | 질문 | 답과 채점 | 결과 |
|---|---|---|---|
| <img src="docs/images/home.png" alt="오늘 복습할 카드 수와 연속 일수를 보여 주는 홈 화면" width="200"> | <img src="docs/images/question.png" alt="남은 시간 원형 표시와 질문이 보이는 복습 화면" width="200"> | <img src="docs/images/answer.png" alt="세 줄 답과 틀림, 맞음 버튼이 보이는 복습 화면" width="200"> | <img src="docs/images/result.png" alt="정답률과 30초 초과 카드 수를 보여 주는 결과 화면" width="200"> |

| 항목 | 내용 |
|---|---|
| 버전 | `1.0.0` |
| 주소 | https://pongpongie.github.io/cs-flashcards/ |
| 카드 | 207장. 입문 30, 기초 70, 중급 65, 심화 42 |
| 저장 위치 | 브라우저 localStorage의 `cs-flashcards.progress.v1` |
| 테스트 | 58개, line coverage 97% |

## 프로젝트 목표

| 목표 | 구현 |
|---|---|
| 매일 시작하는 부담을 줄인다 | 새 카드는 하루 10장까지만 나오고, 낮은 난이도부터 나옵니다 |
| 말하는 속도까지 연습한다 | 30초 안에 답을 열지 못하면 실패로 기록합니다 |
| 외운 카드에 시간을 쓰지 않는다 | 맞을 때마다 복습 간격이 1일, 3일, 7일, 14일, 30일로 늘어납니다 |
| 이동 중에 폰으로 본다 | PWA로 설치할 수 있고 오프라인에서 열립니다 |
| 운영 비용을 0으로 둔다 | 서버와 계정 없이 GitHub Pages의 정적 파일만으로 동작합니다 |

## 기술 스택

| 분류 | 사용 기술 |
|---|---|
| Language | TypeScript 7 |
| UI | React 19, Tailwind CSS 4, `motion`, Pretendard |
| Build | Vite 8, `vite-plugin-pwa` |
| 검증 | zod 4 |
| Test | Vitest 5, React Testing Library |
| 배포 | GitHub Actions, GitHub Pages |

## 주요 기능

### 1. 30초 제한 복습

- 질문이 뜨면 원형 countdown이 30초부터 줄어듭니다.
- 「답 보기」를 누른 시점이 30초를 넘었으면 맞음을 눌러도 실패로 기록하고, 결과 화면에 30초 초과 카드 수를 따로 보여 줍니다.
- 채점 방법은 세 가지입니다. 버튼을 누르거나, 카드를 오른쪽(맞음)이나 왼쪽(틀림)으로 밀거나, 화살표 키를 누릅니다.
- 「되돌리기」로 직전 채점을 취소합니다. 여러 번 눌러 세션 처음까지 되돌릴 수 있습니다.

### 2. Leitner 5단계 간격 복습

| 단계 | 다음 복습까지 |
|---|---|
| 1 | 1일 |
| 2 | 3일 |
| 3 | 7일 |
| 4 | 14일 |
| 5 | 30일 |

맞으면 한 단계 올라가고, 틀리거나 30초를 넘기면 1단계로 돌아갑니다.

### 3. 오늘 볼 카드 선정

- 복습일이 된 카드를 먼저 넣고, 그 뒤에 새 카드를 최대 10장 넣습니다.
- 새 카드는 난이도가 낮은 것부터 나옵니다.
- 홈 화면에서 난이도와 주제로 범위를 좁힐 수 있습니다.
- 복습한 날짜를 기록해 연속 일수를 보여 줍니다.

### 4. 기록 백업

- 설정 화면에서 기록을 JSON 파일로 내보내고 가져옵니다.
- 가져오기는 파일의 카드 수와 현재 카드 수를 보여 준 뒤 「덮어쓰기」를 눌러야 반영됩니다.
- 초기화도 확인을 한 번 더 거칩니다.

## 실행

```bash
npm install
npm run dev        # 개발 서버
npm test           # 테스트
npm run coverage   # coverage 포함 테스트
npm run build      # type check 후 dist/ 생성
npm run preview    # build 결과 확인
```

### 배포

`main`에 push하면 GitHub Actions가 테스트와 build를 거쳐 GitHub Pages에 배포합니다. 저장소 Settings의 Pages에서 Source를 GitHub Actions로 지정해야 합니다.

## 카드 추가

카드는 `cards/level-N.json`에 있습니다. N은 난이도이고 0 입문, 1 기초, 2 중급, 3 심화입니다.

```json
{
  "id": "os-3f9a1c2e",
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

## 시스템 구조도

### 구성 요소

화면은 localStorage를 직접 읽지 않습니다. `App`이 기록을 들고 있다가 `domain`의 순수 함수로 다음 상태를 계산하고, `progressRepository`로 저장합니다.

```mermaid
flowchart LR
    subgraph UI["src/features"]
        Home["HomeView"]
        Review["ReviewView"]
        Result["ResultView"]
        Settings["SettingsView"]
    end
    subgraph Domain["src/domain"]
        Session["session<br/>오늘 볼 카드 선정"]
        Scheduler["scheduler<br/>복습 간격 계산"]
    end
    Cards[("cards/level-N.json")]
    Repo["progressRepository"]
    Storage[("localStorage")]

    Home --> App
    Review --> App
    Result --> App
    Settings --> App
    App --> Session
    App --> Scheduler
    App --> Repo
    Cards --> App
    Repo --> Storage
```

### 채점 흐름

```mermaid
sequenceDiagram
    actor User as 사용자
    participant Review as ReviewView
    participant App
    participant Scheduler as scheduler
    participant Repo as progressRepository

    User->>Review: 답 보기
    Review->>Review: 30초 초과 여부 판정
    User->>Review: 맞음 또는 틀림
    Review->>App: onGrade(카드, 채점과 초과 여부)
    App->>Scheduler: recordReview(기록, 카드, 결과)
    Scheduler-->>App: 새 기록
    App->>Repo: save(새 기록)
    Repo-->>App: 저장 결과
    App-->>Review: 다음 카드
```

### 저장소 구성

```
cards/               카드 데이터 (level-0.json ~ level-3.json)
scripts/             Anki 내보내기 파일 변환
src/domain/          복습 간격 계산, 오늘 볼 카드 선정 (순수 함수)
src/storage/         localStorage 읽기와 쓰기
src/features/        화면 4개 (홈, 복습, 결과, 설정)와 공통 UI
src/data/            카드 JSON 불러오기와 검증
.github/workflows/   테스트, build, Pages 배포
```

## 기술적 의사결정

**1. backend 없이 localStorage만 사용**

- 문제: 혼자 쓰는 복습 앱에 서버와 계정을 두면 운영 비용과 관리할 것이 생깁니다.
- 결정: 카드는 build에 포함하고 기록은 localStorage에 둡니다. 기기를 바꿀 때는 JSON 내보내기와 가져오기를 씁니다.
- 대가: 기기 사이에 기록이 자동으로 맞춰지지 않습니다.

**2. SM-2 대신 Leitner 5단계**

- 결정: 카드마다 난이도 계수를 조정하는 SM-2 대신 고정 간격 5단계를 썼습니다. 채점이 맞음과 틀림 둘뿐이라 계수를 조정할 입력이 부족하고, 207장 규모에서는 고정 간격으로도 하루 복습량이 감당할 만합니다.

**3. 30초 초과 판정은 답을 연 시점의 시계로**

- 문제: countdown 표시는 250ms마다 갱신하는 state라, 그 값으로 판정하면 30초 근처에서 실제 시간과 어긋납니다.
- 결정: 질문이 뜬 시각을 기억해 두고 「답 보기」를 누른 순간의 `Date.now()`와 비교합니다. 화면의 숫자는 표시에만 씁니다.

**4. 카드 id는 질문 hash**

- 문제: 처음에는 파일 안의 줄 순서로 id를 붙였습니다. 중간에 카드를 하나 넣으면 뒤 카드의 id가 전부 밀려, 저장된 복습 기록이 다른 카드에 붙습니다.
- 결정: `topic-<질문 sha1 앞 8자>`로 id를 만듭니다. 순서를 바꾸거나 카드를 추가해도 기존 id가 유지됩니다.
- 대가: 질문 문구를 고치면 그 카드의 기록은 새 카드로 취급됩니다.

**5. 복습 로직은 순수 함수로 분리**

- 결정: `scheduler`와 `session`은 기록과 날짜를 받아 새 기록을 돌려주기만 하고, 시계와 localStorage에 접근하지 않습니다. 오늘 날짜를 인자로 넣어 30일 뒤 상황까지 테스트합니다. 되돌리기는 이전 기록 객체를 stack에 쌓아 두었다가 꺼내는 방식으로 구현했습니다.

**6. 저장 실패를 화면에 알림**

- 문제: localStorage는 용량 초과나 private 모드에서 쓰기가 실패할 수 있습니다.
- 결정: 저장 함수가 성공 여부를 돌려주고, 가져오기와 초기화는 그 결과에 따라 성공 문구나 오류 문구를 보여 줍니다. 저장된 기록이 schema와 맞지 않으면 덮어쓰지 않고 오류 화면에서 사용자가 선택하게 합니다.

## 트러블 슈팅

**1. PWA precache가 3.3MB**

- 원인: Pretendard가 subset 92개로 나뉜 woff2 파일이라, 전부 precache 목록에 들어갔습니다.
- 해결: precache에서 woff2를 빼고 runtime CacheFirst로 돌렸습니다. 실제로 쓴 글자가 든 subset만 받아 cache합니다.

**2. Anki tag가 여러 개인 줄에서 변환 실패**

- 원인: tag가 `memory csharp L2`처럼 주제 둘과 난이도로 된 줄이 있었는데, 변환 script는 주제 하나와 난이도 하나만 기대했습니다.
- 해결: `L<숫자>` 꼴 tag를 난이도로, 나머지 중 첫 tag를 주제로 읽습니다.

**3. 다시 build해도 옛 화면이 표시됨**

- 원인: 이전 build의 service worker가 cache한 파일을 계속 돌려주었습니다.
- 해결: 개발 중에는 브라우저에서 service worker 등록을 해제하고 cache를 지운 뒤 확인합니다.

## 남은 확인 사항

- 카드 밀기 채점은 브라우저에서 직접 끌어 확인했고, 자동 테스트는 없습니다.
- E2E 테스트가 없습니다. 화면 흐름은 React Testing Library 테스트로만 확인합니다.
- 탭 두 개에서 동시에 복습하면 나중에 저장한 쪽이 앞의 기록을 덮어씁니다.
- iOS 홈 화면용 PNG 아이콘이 없어 SVG 아이콘만 제공합니다.
- JS bundle이 527KB(gzip 171KB)로, code splitting을 하지 않았습니다.
