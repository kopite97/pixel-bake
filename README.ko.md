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

- [원화와 재작화](skills/pixel-bake/references/art.md) 단계에서는 Codex에서 사용할 수 있는 이미지 도구로 그림을 만듭니다. 작은 크기에서 중요한 특징과 윤곽이 읽히는지 확인합니다.
- [내보내기](skills/pixel-bake/references/export.md) 단계에서는 픽셀 격자와 투명도를 확인합니다. 필요한 경우에만 색상 수를 줄이거나 단일 레이어 Aseprite 파일로 저장합니다.
- [조명](skills/pixel-bake/references/lighting.md) 단계에서는 직접 그린 높이 맵이나 물체에 맞춰 배치한 입체 형상으로 표면을 표현합니다. 그림은 정지한 채 빛이 움직입니다. 원본에 그려진 그림자는 광원이 움직여도 그대로 남습니다.

## 예제 실행

Node.js 20 이상과 npm이 필요합니다. 완성된 픽셀아트로 시작하므로 이미지 모델이나 API 키 없이 실행할 수 있습니다.

```sh
git clone https://github.com/kopite97/pixel-bake.git
cd pixel-bake
npm ci --prefix skills/pixel-bake --ignore-scripts
node skills/pixel-bake/scripts/bake.mjs --input examples/kettle.png --shapes examples/kettle.json --out out
```

`out/preview.html`을 브라우저에서 열면 **Base**(원본), **Normals**(노말맵), **Lit**(조명)을 비교할 수 있습니다. 그림 위를 드래그해 광원을 옮겨 보세요. **Flicker**를 0으로 내리면 밝기를 일정하게 유지한 채 반사광의 움직임을 볼 수 있습니다. **Travel**도 0으로 내리면 광원이 고정됩니다. **Save PNG**는 현재 화면을 원래 픽셀 크기로 저장합니다.

[표면 설정 파일](examples/kettle.json)을 복사해 수정하거나 `--palette`로 [고정 팔레트](examples/accents.json)를 지정해 볼 수 있습니다. 실행할 때마다 새 출력 폴더를 지정하세요. 개인 작업물과 프로젝트 전용 지침은 이 저장소 밖에 보관하세요.

내보내기와 렌더링 테스트는 저장소 루트에서 `node --test tests/bake.test.mjs`로 실행합니다.
