; Tauri's NSIS template sets ProductName, LegalCopyright and the versions on the
; installer file, but never CompanyName, so Windows showed the company as blank.
; This file is included at the top level of the template, before MANUFACTURER is
; defined, so the name is written out here. Keep it equal to bundle.publisher in
; tauri.conf.json.
VIAddVersionKey "CompanyName" "Antarya Technologies"
