# Kasbi Grok Voice - issue a short-lived client secret. No API key is saved.
# Run locally in Windows PowerShell; inspect this file before running.
$ErrorActionPreference = 'Stop'
$key = $null
$bstr = [IntPtr]::Zero
try {
    if ($env:XAI_API_KEY) {
        $key = $env:XAI_API_KEY
    } else {
        $secure = Read-Host "Enter your Grok API key (hidden; never shared with Kasbi)" -AsSecureString
        $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
        $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    }
    if ([string]::IsNullOrWhiteSpace($key)) { throw "API key is missing" }
    $result = Invoke-RestMethod -Method Post -Uri 'https://api.grok.com/v1/realtime/client_secrets' -Headers @{ Authorization = "Bearer $key" } -ContentType 'application/json' -Body '{"expires_after":{"seconds":300}}'
    if ($result.value -notlike 'xai-realtime-client-secret-*') { throw "Unexpected client secret format" }
    Write-Host "Short-lived token valid for approximately 5 minutes. Paste ONLY the temporary token into Kasbi:"
    Write-Host $result.value
    if ((Read-Host 'Copy temporary token to clipboard? (y/N)') -eq 'y') { Set-Clipboard -Value $result.value; Write-Host 'Temporary token copied.' }
} catch {
    Write-Host "Token creation failed. Check your API access, billing, key and connectivity. No key was saved." -ForegroundColor Red
} finally {
    $key = $null
    if ($bstr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
    if ($secure) { $secure.Dispose() }
}
