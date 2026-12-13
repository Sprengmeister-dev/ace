import AppKit

let folder = URL(fileURLWithPath: CommandLine.arguments[1])
for size in [16, 32, 128, 256, 512] {
    for scale in [1, 2] {
        let n = size * scale
        let image = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: n, pixelsHigh: n,
            bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
            colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
        NSGraphicsContext.saveGraphicsState()
        let ctx = NSGraphicsContext(bitmapImageRep: image)!
        NSGraphicsContext.current = ctx
        ctx.cgContext.scaleBy(x: CGFloat(n)/48, y: CGFloat(n)/48)
        let base = NSBezierPath(roundedRect: NSRect(x: 4, y: 4, width: 40, height: 40), xRadius: 10, yRadius: 10)
        NSGradient(starting: NSColor(red: 0.22, green: 0.23, blue: 0.76, alpha: 1),
                   ending: NSColor(red: 0.40, green: 0.44, blue: 1, alpha: 1))!.draw(in: base, angle: 90)
        NSColor.white.set()
        let path = NSBezierPath()
        path.move(to: NSPoint(x: 24, y: 33))
        path.line(to: NSPoint(x: 24, y: 15))
        path.move(to: NSPoint(x: 14, y: 15))
        path.line(to: NSPoint(x: 14, y: 21))
        path.curve(to: NSPoint(x: 17, y: 24), controlPoint1: NSPoint(x: 14,y:24), controlPoint2: NSPoint(x:15,y:24))
        path.line(to: NSPoint(x: 31, y: 24))
        path.curve(to: NSPoint(x: 34, y: 21), controlPoint1: NSPoint(x: 33,y:24), controlPoint2: NSPoint(x:34,y:24))
        path.line(to: NSPoint(x: 34, y: 15))
        path.lineWidth = 2.3
        path.stroke()
        for x in [14,24,34] { NSBezierPath(ovalIn: NSRect(x:x-3,y:12,width:6,height:6)).fill() }
        NSBezierPath(ovalIn: NSRect(x:20,y:29,width:8,height:8)).fill()
        NSGraphicsContext.restoreGraphicsState()
        let name = "icon_\(size)x\(size)" + (scale == 2 ? "@2x" : "") + ".png"
        try image.representation(using: .png, properties: [:])!.write(to: folder.appendingPathComponent(name))
    }
}
