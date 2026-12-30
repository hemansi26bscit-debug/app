Add-Type -AssemblyName System.Drawing

$ResDir = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) 'res'
$Sizes = @{
  'mipmap-mdpi'    = 48
  'mipmap-hdpi'    = 72
  'mipmap-xhdpi'   = 96
  'mipmap-xxhdpi'  = 144
  'mipmap-xxxhdpi' = 192
}

foreach ($entry in $Sizes.GetEnumerator()) {
  $folder = Join-Path $ResDir $entry.Key
  New-Item -ItemType Directory -Force -Path $folder | Out-Null
  $s = [int]$entry.Value
  $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  # Royal blue rounded square background
  $rect = New-Object System.Drawing.RectangleF(0, 0, $s, $s)
  $r = $s * 0.22
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc(0, 0, $d, $d, 180, 90)
  $path.AddArc($s - $d, 0, $d, $d, 270, 90)
  $path.AddArc($s - $d, $s - $d, $d, $d, 0, 90)
  $path.AddArc(0, $s - $d, $d, $d, 90, 90)
  $path.CloseFigure()

  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(255, 11, 31, 58),
    [System.Drawing.Color]::FromArgb(255, 29, 78, 216),
    45
  )
  $g.FillPath($brush, $path)

  # Crisp white briefcase glyph
  $strokeW = [Math]::Max(2.0, $s * 0.062)
  $whitePen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, $strokeW)
  $whitePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $whitePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $whitePen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

  $accentPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 147, 197, 253), $strokeW)
  $accentPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $accentPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  # Body
  $bx = $s * 0.25
  $by = $s * 0.34
  $bw = $s * 0.50
  $bh = $s * 0.38
  $g.DrawRectangle($whitePen, $bx, $by, $bw, $bh)

  # Handle
  $hx = $s * 0.39
  $hy = $s * 0.23
  $hw = $s * 0.22
  $hh = $s * 0.11
  $g.DrawLine($whitePen, $hx, $hy + $hh, $hx, $hy)
  $g.DrawLine($whitePen, $hx, $hy, $hx + $hw, $hy)
  $g.DrawLine($whitePen, $hx + $hw, $hy, $hx + $hw, $hy + $hh)

  # Center accent line
  $g.DrawLine($accentPen, $bx, $by + ($bh * 0.48), $bx + $bw, $by + ($bh * 0.48))

  $outFile = Join-Path $folder 'ic_launcher.png'
  $bmp.Save($outFile, [System.Drawing.Imaging.ImageFormat]::Png)
  $whitePen.Dispose(); $accentPen.Dispose(); $brush.Dispose(); $path.Dispose(); $g.Dispose(); $bmp.Dispose()
  Write-Host "Generated $outFile (${s}x${s})"
}
