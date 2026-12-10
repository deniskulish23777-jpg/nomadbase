$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$agent = 'NomadBaseStudentProject/1.0 (Wikimedia image download for a student web project)'
$jsonPath = Join-Path (Get-Location) 'public/cities.json'
if (-not (Test-Path $jsonPath -PathType Leaf)) { throw 'Run this script from the nomadbase project folder (public/cities.json not found).' }
$images = Join-Path (Get-Location) 'public/images'
New-Item -ItemType Directory -Force -Path $images | Out-Null
$cities = @(Get-Content -Raw -Encoding UTF8 -LiteralPath $jsonPath | ConvertFrom-Json)
$files = @(
    @{id=4; name='barcelona'; title='Barcelona city view.jpg'},
    @{id=5; name='rome'; title='Rome skyline panorama (cropped).jpg'},
    @{id=6; name='paris'; title='Paris Skyline at Sunset.jpg'},
    @{id=7; name='berlin'; title='Berlin TV tower city skyline (41610209475).jpg'},
    @{id=8; name='amsterdam'; title='KeizersgrachtReguliersgrachtAmsterdam.jpg'},
    @{id=9; name='prague'; title='Prague skyline at dawn.jpg'},
    @{id=10; name='budapest'; title='Budapest Parlament by night WUXGA.jpg'},
    @{id=11; name='vienna'; title='Vienna Skyline.jpg'},
    @{id=12; name='tokyo'; title='Minato City, Tokyo, Japan (Night)-denoised.jpg'},
    @{id=13; name='seoul'; title='Seoul Cityscape From the Sky Park (6907573433).jpg'},
    @{id=14; name='singapore'; title='Singapore city skyline (Zexsen).jpg'},
    @{id=15; name='kuala-lumpur'; title='Kuala Lumpur Malaysia Skyline-01.jpg'},
    @{id=16; name='dubai'; title='Dubai Marina and skyline from Le Royal M' + [char]233 + 'ridien Beach Resort and Spa 3.jpg'},
    @{id=17; name='hong-kong'; title='Hong Kong City.jpg'},
    @{id=18; name='da-nang'; title='Bright Da Nang skyline (Unsplash).jpg'},
    @{id=19; name='taipei'; title='Greater Taipei Skyline from Hongludi Temple 20210115.jpg'},
    @{id=20; name='chiang-mai'; title='Chiang Mai View from Doi Suthep.jpg'}
)
$titles = ($files | ForEach-Object { 'File:' + $_.title }) -join '|'
$api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=imageinfo&iiprop=url%7Cextmetadata%7Cmime&iiurlwidth=960&titles=' + [uri]::EscapeDataString($titles)
$pages = (Invoke-RestMethod -Uri $api -UserAgent $agent -TimeoutSec 40).query.pages
$utf8 = New-Object System.Text.UTF8Encoding($false)
$creditsPath = Join-Path (Get-Location) 'public/photo-credits.txt'
$credits = @()
if (Test-Path $creditsPath) { $credits = @(Get-Content -Encoding UTF8 -LiteralPath $creditsPath) }
function PlainText($s) { [Net.WebUtility]::HtmlDecode(([string]$s -replace '<[^>]*>', ' ')).Trim() }
$ok = 0
foreach ($file in $files) {
    $city = $cities | Where-Object { $_.id -eq $file.id } | Select-Object -First 1
    if (-not $city) { Write-Warning "Missing city ID $($file.id)"; continue }
    $name = $file.name + '.jpg'
    $dest = Join-Path $images $name
    $temp = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString() + '.jpg')
    try {
        $page = $pages | Where-Object { $_.title -eq ('File:' + $file.title) } | Select-Object -First 1
        if (-not $page.imageinfo) { throw 'Wikimedia file not found' }
        $info = $page.imageinfo[0]
        if ($info.mime -ne 'image/jpeg') { throw 'Source is not JPEG' }
        $downloaded = $false
        $urls = @($info.thumburl, $info.url) | Where-Object { $_ } | Select-Object -Unique
        foreach ($url in $urls) {
            try {
                Invoke-WebRequest -UseBasicParsing -Uri $url -UserAgent $agent -OutFile $temp -TimeoutSec 45
                $bytes = [IO.File]::ReadAllBytes($temp)
                if ($bytes.Length -lt 1000 -or $bytes[0] -ne 255 -or $bytes[1] -ne 216) { throw 'Not a valid JPEG download' }
                $downloaded = $true
                break
            } catch { Start-Sleep -Seconds 2 }
        }
        if (-not $downloaded) { throw 'Download failed' }
        Move-Item -LiteralPath $temp -Destination $dest -Force
        $city.image = 'images/' + $name
        $author = PlainText $info.extmetadata.Artist.value
        $license = PlainText $info.extmetadata.LicenseShortName.value
        $licenseUrl = $info.extmetadata.LicenseUrl.value
        $source = $info.descriptionurl
        $credits = @($credits | Where-Object { $_ -notlike ($name + ' |*') })
        $credits += "$name | $author | $license | $licenseUrl | $source"
        $ok++
        Write-Host "OK: $name" -ForegroundColor Green
    } catch { Write-Warning "FAILED: $name - $($_.Exception.Message)" }
    finally { if (Test-Path $temp) { Remove-Item -LiteralPath $temp -Force } }
    Start-Sleep -Milliseconds 800
}
if ($ok -gt 0) {
    [IO.File]::WriteAllText($jsonPath, ($cities | ConvertTo-Json -Depth 10), $utf8)
    [IO.File]::WriteAllLines($creditsPath, [string[]]$credits, $utf8)
}
Write-Host "Downloaded $ok / 17 photos. JSON paths updated for successful downloads."
