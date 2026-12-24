-- Original 48 px test patterns. The four plates share anchors with beacon.json.
-- aseprite -b --script-param dir=NEW_EXISTING_FOLDER --script examples/beacon.lua
local out = assert(app.params.dir)
local strip = Image(48*4+3*2,48)
local function plate(index, name, hex)
  local ink, noon, dusk, night = index==1, index==2, index==3, index==4
  local palette = {}
  for c in hex:gmatch("%x+") do
    table.insert(palette, app.pixelColor.rgba(tonumber(c:sub(1,2),16),
      tonumber(c:sub(3,4),16), tonumber(c:sub(5,6),16), 255))
  end
  local im = Image(48,48)
  -- Slots 1–5 sky, 6–9 sea and rock, 10–13 tower, 14–16 roof and lamp.
  local function run(y,x,r,c,alternate)
    for u=math.max(0,x),math.min(47,r) do
      im:drawPixel(u,y,palette[alternate and (u+y)%2==0 and alternate or c])
    end
  end
  local function box(x,y,r,b,c,alt)
    for v=y,b do run(v,x,r,c,alt) end
  end
  local function stamp(x,y,rows)
    for j,row in ipairs(rows) do
      for i=1,#row do
        local c=tonumber(row:sub(i,i),16)
        if c then run(y+j-1,x+i-1,x+i-1,c==0 and 16 or c) end
      end
    end
  end
  box(0,0,47,37,1)
  box(0,9,47,37,2,(night or ink) and 1)
  box(0,14,47,37,2)
  box(0,20,47,37,3,night and 2)
  box(0,24,47,37,3)
  box(0,30,47,37,4)
  if ink then
    box(0,0,47,13,5)
    box(0,0,47,3,9,5)
    box(0,4,15,7,9,5)
    for j,r in ipairs({1,3,4,4,4,4,4,3,1}) do run(j+6,9-r,9+r,9) end
  elseif not night then
    for j,r in ipairs({2,4,5,5,6,6,6,6,6,5,5,4,2}) do run(j+6,10-r,10+r,5) end
  end
  if night then
    stamp(7,2,{"..55...",".55....","55.....","55.....","555...5",".55555.","..555.."})
    for _,p in ipairs({{3,4},{18,2},{32,6},{37,3},{45,9},{15,5},{2,17},{34,19}}) do
      run(p[2],p[1],p[1],5)
    end
    stamp(40,11,{".5.","505",".5."})
    for x=0,21 do
      local dy=math.floor((22-x)/4)
      box(x,14-dy,x,15+dy,3,4)
      box(x,14-math.floor(dy/2),x,15+math.floor(dy/2),4,5)
    end
  else
    stamp(31,7,{"99...99","..9.9..","...9..."})
    stamp(38,5,{"99..9","..99."})
    stamp(1,16,{"..555.....","55555555..","5555555555"})
    run(18,10,17,5)
    run(20,7,12,5)
    stamp(35,18,{".....555..","....555555",".555555555","5555555555555"})
    run(23,31,38,5)
  end
  -- Far cliffs, then water and broken reflections.
  for x=0,47 do
    local d=math.min(x,47-x)
    local top=29+math.floor(d/2)+(x>24 and -2 or 0)
    box(x,top,x,37,2,ink and 9)
    if d<9 then box(x,top+3,x,37,6) end
  end
  box(0,38,47,47,6)
  box(0,38,47,38,7)
  if dusk or night then
    for j=0,9 do run(38+j,7+(j%3),14-j%2,4,7) end
  end
  for _,p in ipairs({{0,40,6},{8,39,14},{39,40,46},{6,42,12},{0,44,2},
    {41,43,47},{32,45,38},{25,44,30},{14,46,22},{3,46,8},{9,45,11},{42,47,45}}) do
    run(p[2],p[1],p[3],7)
    if p[3]-p[1]>4 then run(p[2],p[1]+1,p[1]+3,5) end
  end
  -- Island with a grass shelf, separated rock faces and reflected base.
  for j,r in ipairs({7,10,12,14,15,16,17,19,20}) do
    run(j+30,25-r,24+r,9)
  end
  run(40,11,39,9)
  run(41,17,31,9)
  if night or ink then run(42,19,29,9,6) end
  stamp(7,32,{
    "............8888888888888..........",
    ".........888888888888888888........",
    ".......8888888999888889888888......",
    ".....888..888999.8888..98888888....",
    "....88...88899..8888...988..8888...",
    "...88...888....888......8....888...",
    ".888...888....888............88.88.",
    "88.....88.....88.................88"})
  run(32,16,32,7)
  run(33,14,23,7)
  run(34,13,15,7)
  if ink then
    for j=0,3 do run(35+j,14-j,23-j,9,5) end
  end
  -- Tapered tower. Broad value planes share one silhouette.
  local outline = (ink or noon) and 9 or 10
  for y=18,32 do
    local r = 4 + math.floor((y-18)/5)
    local stripe = y>=23 and y<=26
    run(y,25-r,25+r,outline)
    run(y,26-r,24+r,stripe and 14 or 11)
    run(y,26-r,25,stripe and 15 or 13)
    run(y,26,27,stripe and 15 or 12)
    if dusk then
      run(y,25-r,25-r,stripe and 15 or 13)
      run(y,25+r,25+r,stripe and 14 or 11)
    end
    if ink and not stripe then run(y,28,24+r,9,5) end
    if night and not stripe then run(y,26-r,25,12,13) end
  end
  stamp(23,28,{".99.","9999","9099","9e99","9e99"})
  box(24,20,25,21,9)
  run(21,24,24,16)
  run(33,21,28,11)
  run(34,20,26,12)
  run(35,19,23,11)
  -- Lantern, gallery railing, finial and pennant.
  box(21,12,29,17,9)
  box(22,13,28,16,14)
  box(22,13,26,16,16)
  run(14,22,26,5)
  box(23,13,23,16,10)
  box(27,13,27,16,10)
  for x=18,32,2 do box(x,16,x,17,9) end
  run(16,18,21,9)
  run(16,29,32,9)
  run(18,18,32,9)
  run(19,20,30,10)
  run(18,19,25,12)
  box(25,2,25,7,9)
  stamp(26,2,{"fff....","feefff.","ee..e.."})
  stamp(19,7,{".....999.....","....9ffe9....","...9fffee9...","..9ffffeee9..",".9ffffeeeee9.","9999999999999"})
  if dusk then
    stamp(19,7,{".....fee.....","....fffee....","...ffffeee...","..fffffeeee..",".ffffffeeeee.","eeeeeeeeeeeee"})
    run(18,18,26,13)
    run(19,20,29,14)
    run(29,2,9,4)
    run(28,37,43,4)
  end
  if ink then
    run(2,24,32,5)
    run(3,24,32,5)
    box(25,2,25,6,9)
    stamp(26,2,{"999....","999999.","99..9.."})
    run(10,23,24,5)
    run(11,22,23,5)
    run(32,19,31,9)
    run(33,20,29,5)
    run(34,18,28,9)
  end
  -- Fence and foreground spray.
  run(30,11,17,9)
  for x=12,18,3 do box(x,29,x,33,9) end
  stamp(32,27,{"...9...","..989..","..989..",".98899.",".98999.","9889999","...9..."})
  run(39,2,8,5)
  run(40,5,11,7)
  run(39,42,47,7)
  run(40,37,42,5)
  im:saveAs(app.fs.joinPath(out,name..".png"))
  strip:drawImage(im,Point((index-1)*50,0))
end
plate(1,"ink",   "1b1e36 fff0c4 fff0c4 fff0c4 fff0c4 1b1e36 fff0c4 fff0c4 1b1e36 1b1e36 1b1e36 fff0c4 fff0c4 1b1e36 1b1e36 fff0c4")
plate(2,"noon",  "3baaca 51c8da 84e2db b9efce fff6cd 226091 45c4c4 535777 20223e 393751 8794ad c3dade fff6cd 9c3146 f15b39 ffcd56")
plate(3,"dusk",  "725582 ae6b91 f59480 ffbd83 fff0b2 554876 cd7887 67436a 292347 483054 955179 d68785 ffd494 8a355f ff684d fff0b2")
plate(4,"night", "0c1029 1a2150 263977 4060a1 8fded6 17214a 4060a1 263977 0c1029 17214a 263977 4060a1 8fded6 8b3c63 f06c54 ffe6a1")
strip:resize(198*5,48*5)
strip:saveAs(app.fs.joinPath(out,"comparison.png"))
