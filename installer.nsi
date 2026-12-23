Unicode true
Name "FilePilot AI"
OutFile "release/FilePilot-AI-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\FilePilot AI"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Icon "build/icon.ico"
UninstallIcon "build/icon.ico"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section
  SetOutPath "$INSTDIR"
  File /r "release/win-unpacked/*"
  File "/oname=filepilot.ico" "build/icon.ico"
  Delete "$DESKTOP\FilePilot AI.lnk"
  Delete "$SMPROGRAMS\FilePilot AI.lnk"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\FilePilot AI.lnk" "$INSTDIR\FilePilot AI.exe" "" "$INSTDIR\filepilot.ico"
  CreateShortcut "$SMPROGRAMS\FilePilot AI.lnk" "$INSTDIR\FilePilot AI.exe" "" "$INSTDIR\filepilot.ico"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FilePilotAI" "DisplayName" "FilePilot AI"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FilePilotAI" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  Exec '"$INSTDIR\FilePilot AI.exe"'
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\FilePilot AI.lnk"
  Delete "$SMPROGRAMS\FilePilot AI.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FilePilotAI"
SectionEnd
