param([string]$OutDir = (Join-Path $PSScriptRoot '..\public'))
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Drawing.Drawing2D

function New-RoundRect([System.Drawing.RectangleF]$r, [float]$radius) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $p.AddArc($r.X, $r.Y, $d, $d, 180, 90)
  $p.AddArc($r.Right - $d, $r.Y, $d, $d, 270, 90)
  $p.AddArc($r.Right - $d, $r.Bottom - $d, $d, $d, 0, 90)
  $p.AddArc($r.X, $r.Bottom - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function New-Icon([int]$size, [string]$path, [float]$corner = 112) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $s = $size / 512.0

  $bg = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#1a1512'))
  $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
  $rp = New-RoundRect $rect ([float]($corner * $s))
  $g.FillPath($bg, $rp)

  $c1 = [System.Drawing.ColorTranslator]::FromHtml('#d9c29a')
  $c2 = [System.Drawing.ColorTranslator]::FromHtml('#8c6c3c')
  $circleRect = New-Object System.Drawing.RectangleF([float](86 * $s), [float](86 * $s), [float](340 * $s), [float](340 * $s))
  $lg = New-Object System.Drawing.Drawing2D.LinearGradientBrush($circleRect, $c1, $c2, 45.0)
  $pen = New-Object System.Drawing.Pen($lg, [float](6 * $s))
  $g.DrawEllipse($pen, $circleRect)

  $font = New-Object System.Drawing.Font('Georgia', [float](200 * $s * 72 / 96), [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
  $textRect = New-Object System.Drawing.RectangleF(0, [float](-14 * $s), $size, $size)
  $g.DrawString('L', $font, $lg, $textRect, $fmt)

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Output "$path $((Get-Item $path).Length) bytes"
}

$out = (Resolve-Path $OutDir).Path
New-Icon 192 (Join-Path $out 'icon-192.png')
New-Icon 512 (Join-Path $out 'icon-512.png')
# iOS home-screen icon: iOS applies its own corner mask, so keep it square and full-bleed.
New-Icon 180 (Join-Path $out 'apple-touch-icon.png') 0
