# PixelBake

[English](README.md) · [스킬 지침](skills/pixel-bake/SKILL.md) · [조명 가이드](skills/pixel-bake/references/lighting.md)

PixelBake는 원화를 픽셀아트로 다시 그리고, 정지된 그림에 빛을 비춰 볼 수 있는 Codex 스킬입니다. **`$pixel-bake`로 직접 호출할 때만** 사용합니다. [자동 호출을 꺼 두었으므로](skills/pixel-bake/agents/openai.yaml) 평소 아트 작업에는 기존 방식을 그대로 쓸 수 있습니다.

![구리 주전자의 기본 픽셀아트, 노말맵, 따뜻한 조명을 비춘 모습](examples/stages.png)

*왼쪽부터 80×80px 19색 원본, 노말맵, 조명 미리보기의 한 프레임입니다.*

## 설치와 호출

Codex에 아래와 같이 요청합니다.

```text
$skill-installer install https://github.com/kopite97/pixel-bake/tree/main/skills/pixel-bake
```

다음 메시지부터 참고 이미지를 첨부하거나 원하는 그림을 설명하고 필요한 단계만 요청할 수 있습니다.

```text
$pixel-bake 첨부한 초상화를 120×160px로 다시 그려줘.
얼굴 대부분은 그림자에 두고 눈과 머리카락 일부에 횃불이 닿게 해줘.
원화, 픽셀아트, 조명 적용 결과를 같은 구도로 비교해줘.

$pixel-bake 이 PNG의 크기와 색을 유지해줘.
금속과 가죽의 반사 차이가 보이도록 노말맵과 재질 맵을 만들고
광원만 움직이는 오프라인 미리보기를 만들어줘.
```

## 같은 구도에서 표현 기법 비교하기

![왼쪽부터 2색 판화풍, 한낮, 해 질 녘, 밤의 등대](skills/pixel-bake/assets/styles/comparison.png)

스킬에 포함한 48×48px 등대 네 장은 이 프로젝트용으로 직접 그렸습니다. **Ink**는 2색을 일정한 패턴으로 섞어 중간 명도를 만듭니다. **Noon**과 **Dusk**는 모두 15색입니다. 지붕과 탑의 짙은 외곽선을 빛이 닿는 쪽에서 열면 두께와 거리감이 어떻게 달라지는지 비교해 보세요. **Night**는 9색으로 빛줄기에 디더링을 넣었습니다. [스타일 가이드](skills/pixel-bake/references/styles.md)에 원본 PNG 네 장과 공통 표면 설정이 있습니다. [Aseprite 작화 코드](examples/beacon.lua)로 다시 그릴 수도 있습니다.

[픽셀 표현과 교정 가이드](skills/pixel-bake/references/art.md)에 따라 먼저 단색 실루엣에서 붙어 버린 틈을 찾고, 확대해서 계단의 길이와 모서리 두께를 고칩니다. 명암을 세 덩어리로 줄여 초점이 읽히는지 확인한 뒤 색 단계, 선택적 외곽선, 안티앨리어싱과 질감을 조정합니다. 수정할 때마다 1배율로 돌아가 작은 특징이 남았는지 확인하세요.

## 예제 실행

Node.js 20 이상과 npm이 필요합니다. 완성된 픽셀아트로 시작하므로 이미지 모델이나 API 키 없이 실행할 수 있습니다.

```sh
git clone https://github.com/kopite97/pixel-bake.git
cd pixel-bake
npm ci --prefix skills/pixel-bake --ignore-scripts
node skills/pixel-bake/scripts/bake.mjs --input examples/kettle.png --shapes examples/kettle.json --out out
```

`out/preview.html`을 브라우저에서 열면 **Base**(원본), **Normals**(노말맵), **Lit**(조명)을 비교할 수 있습니다. **Preset**에서 움직이는 횃불(Torch), 명암 대비가 큰 키아로스쿠로(Chiaroscuro), 중립광(Studio), 달빛(Moonlight), 노을(Sunset)을 전환합니다. 그림을 드래그해 광원을 옮기고 **Flicker**를 0으로 내리면 밝기가 일정해집니다. **Travel**도 0으로 내리면 광원이 고정됩니다. **Reset**은 선택한 프리셋을 초기화하고 **Save PNG**는 현재 화면을 원래 크기로 저장합니다.

![구리 주전자에 적용한 조명 프리셋 5종](examples/lighting.png)

기본값은 횃불입니다. `--preset chiaroscuro`를 주면 키아로스쿠로로 시작합니다. `--torch X,Y`는 횃불 모드에서만 지정한 위치의 불투명한 영역에 불꽃을 그립니다. [조명 가이드](skills/pixel-bake/references/lighting.md)에서 8초 반복 동작과 높이 맵 사용법을 확인하세요. 원본에 그려진 그림자는 그대로 남습니다.

[재질별 노말맵 가이드](skills/pixel-bake/references/materials.md)는 피부, 머리카락, 천, 가죽, 황동, 나무, 돌, 유리, 불씨의 표면 형태와 반사 특성을 다룹니다. 둥근 황동 테두리는 `tube`와 `"finish":"brass"`를 조합합니다. 천은 넓은 면을 평평하게 두고 큰 주름에만 낮은 높이를 줍니다. 기존 방식대로 반사 강도, 거칠기, 발광량을 배열로 지정해도 됩니다.

[표면 설정 파일](examples/kettle.json)을 복사해 수정하거나 `--palette`로 [고정 팔레트](examples/accents.json)를 지정해 볼 수 있습니다. 실행할 때마다 새 출력 폴더를 지정하세요. 개인 작업물과 프로젝트 전용 지침은 이 저장소 밖에 보관하세요.

## 자동 품질 검사와 Aseprite 레이어

실행할 때마다 `report.json`에 [측정값과 경고](skills/pixel-bake/references/quality.md)를 기록합니다. 반투명 픽셀 수, 고립된 픽셀 좌표, 한 번만 사용한 색과 명도 범위를 확인하세요. 조명 작업에서는 노말 벡터 길이·방향, 기울어진 픽셀 수, 맵과 원본의 알파 차이도 검사합니다. 경고가 있어도 그림을 자동으로 바꾸지 않습니다. `--strict`를 추가하면 경고가 있을 때 결과물을 저장한 뒤 종료 코드 2를 반환합니다. 처리 오류는 1입니다.

`--aseprite "실행 파일 경로"`만 주면 단일 레이어로 저장합니다. 부위별 편집에는 Lua를 지원하는 Aseprite 실행 파일과 [레이어 설정](examples/kettle.layers.json)을 함께 지정합니다.

```sh
node skills/pixel-bake/scripts/bake.mjs --input examples/kettle.png --shapes examples/kettle.json --preset chiaroscuro --aseprite "path/to/aseprite" --layers examples/kettle.layers.json --strict --out kettle-study
```

예제는 Base, Patina, Brass, Jewel 네 레이어를 표시하고 데이터 맵 세 장은 숨깁니다. 저장 후 CLI로 다시 열어 각 레이어와 전체 합성의 RGBA를 검증합니다. 같은 색을 여러 부위에서 쓴다면 [알파 마스크](skills/pixel-bake/references/export.md#editable-aseprite-parts)로 나누세요. 원본 크기와 색을 유지하려면 크기·팔레트·색 수·이진 투명도 옵션을 생략합니다. 완전히 투명한 픽셀의 RGB는 0으로 정리됩니다.

저장소 루트에서 `node --test tests/bake.test.mjs`를 실행합니다. `ASEPRITE` 환경 변수에 실행 파일 경로를 지정하면 실제 CLI 재열기 테스트도 실행합니다. 미지정 시 해당 테스트만 건너뜁니다.
