import AppKit
let img = NSImage(contentsOfFile: "/Users/fanqie/Documents/car-game/assets/cars/tank300-rear.png")!
let rep = NSBitmapImageRep(data: img.tiffRepresentation!)!
let w = rep.pixelsWide, h = rep.pixelsHigh
print("size:", w, "x", h)
for (x, y) in [(2,2),(w-3,2),(2,h-3),(w-3,h-3),(w/2,5)] {
  let c = rep.colorAt(x: x, y: y)!
  print("(\(x),\(y)) alpha:", c.alphaComponent, "rgb:", c.redComponent, c.greenComponent, c.blueComponent)
}
