# Windows 7 subprocess compatibility

On Windows 7 the DSH host runs inside a Job Object that allows breakaway, but
Windows 7 cannot nest Job Objects. DSH's Windows subprocess runner creates each
target suspended and then tries to place it into a new Job; that call fails
with `AssignProcessToJobObject failed (Win32 5)`. This affects the PowerShell,
glob, and grep tools.

This local plugin leaves DSH's own implementation intact and selects its
existing `fallback` subprocess containment on Windows 7 and older (Windows
version 6.1 or below). The fallback starts processes with Node's
`child_process.spawn` and terminates trees with `taskkill`. All other systems
and terminal launches keep their default behavior.

Uninstalling this plugin restores the default (failing on this OS) job-runner
selection.
