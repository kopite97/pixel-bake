-- Invoked once to assemble and again in a fresh process to inspect the saved file.
local params = app.params
local sprite = app.sprite
local i = 1
while params["layer" .. i] do
  local name = params["layer" .. i]
  local visible = i <= tonumber(params.visible)
  local image = Image{ fromFile=app.fs.joinPath(params.dir, i .. ".png") }
  if params.target then
    if i == 1 then sprite = Sprite(image.width, image.height, ColorMode.RGB) end
    local layer = i == 1 and sprite.layers[1] or sprite:newLayer()
    layer.name = name
    layer.isVisible = visible
    sprite:newCel(layer, 1, image, Point(0, 0))
  else
    local layer = sprite.layers[i]
    assert(layer.name == name and layer.isVisible == visible, "Layer mismatch at " .. i)
    local cel = layer:cel(1)
    local restored = Image(sprite.spec)
    restored:drawImage(cel.image, cel.position, 255, BlendMode.SRC)
    assert(restored.bytes == image.bytes, "Changed pixels in layer " .. i)
  end
  i = i + 1
end
assert(#sprite.layers == i - 1, "Unexpected layer count")
if params.target then
  sprite:saveAs(params.target)
end
