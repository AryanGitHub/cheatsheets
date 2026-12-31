# 10. Systemd Services, Unit Files & Process Tracing — Quick Revision Cheat Sheet

> **Series:** Linux Administration · **Source:** *Systemd Explained: How to Manage Linux Services Easily* (Learn Linux TV)
> **Pages:** 3 (Page 1: `systemctl` Commands & Priorities / Page 2: Unit Anatomy, Overrides & Custom Units / Page 3: Search, Tracing & Checklists)

## ⚡ Quick Reference Card — Everyday `systemctl` (`.service` suffix optional)

| Action | Command | Notes |
| :--- | :--- | :--- |
| **Check status** | `systemctl status <unit>` | Shows active state, PID, memory, and recent logs (no `sudo` needed for basic view) |
| **Start / Stop** | `sudo systemctl start <unit>` / `sudo systemctl stop <unit>` | Immediate runtime change only (does not alter boot behavior) |
| **Restart** | `sudo systemctl restart <unit>` | Stops & starts (brief downtime; new PID) |
| **Reload config** | `sudo systemctl reload <unit>` | Re-reads config *without* dropping active connections (if `ExecReload` supported) |
| **Reload or Restart** | `sudo systemctl reload-or-restart <unit>` | Reloads if supported; otherwise falls back to restart |
| **Enable / Disable boot** | `sudo systemctl enable <unit>` / `sudo systemctl disable <unit>` | Creates/removes boot symlink (`disable` does *not* stop a running service) |
| **Enable & Start / Disable & Stop** | `sudo systemctl enable --now <unit>` / `sudo systemctl disable --now <unit>` | Changes boot state **and** runtime state in one command |
| **Edit (Drop-in Override)** | `sudo systemctl edit <unit>` | Creates safe `override.conf` drop-in |
| **Edit (Full copy)** | `sudo systemctl edit --full <unit>` | Copies full unit file to `/etc/systemd/system/` for editing |
| **Revert Overrides** | `sudo systemctl revert <unit>` | Deletes custom overrides/drop-ins and restores vendor default |
| **View active unit file** | `systemctl cat <unit>` | Displays active unit file plus all drop-in overrides |
| **Reload systemd** | `sudo systemctl daemon-reload` | Forces systemd to re-read modified or new unit files on disk |

## 🧠 Core Concepts & Everyday Workflow

* **Init System (PID 1):** First kernel-started user process; initializes OS, manages daemons, tracks state. **Systemd** is standard across Ubuntu, Debian, RHEL, Fedora, Arch (replacing SysVinit).
* **Units & Common Types:** Managed resources defined by unit files: `.service` (daemons like `apache2.service`, `sshd.service`), `.socket` (network/IPC activation), `.timer` (scheduled tasks, alt to `cron`), `.mount` (mount points), `.target` (boot sync groups like runlevels, e.g. `multi-user.target`, `graphical.target`).
* **Reading `status`:** `Loaded:` (file path + `enabled`/`disabled`), `Active:` (`active (running)`, `inactive (dead)`, `failed`), `Main PID:`, `Logs:` (last few `journald` lines).
* **`.service` suffix is optional:** `systemctl status apache2` is identical to `systemctl status apache2.service`.
* **`start` vs. `enable` & `reload` vs. `restart`:** `start`/`stop` = runtime now; `enable`/`disable` = next boot (combine with `--now`, e.g. `sudo systemctl enable --now apache2`). `restart` causes downtime; `reload` signals in-place config reload (**zero downtime**).

### Unit File Locations & Priority (Higher Overrides Lower)
| Priority | Directory | Purpose |
| :--- | :--- | :--- |
| **1 (Highest)** | `/etc/systemd/system/` | **Local administrator configs & custom units.** Put all overrides/custom files here. |
| **2 (Medium)** | `/run/systemd/system/` | **Runtime unit files.** Temporary generated files; cleared on reboot. |
| **3 (Lowest)** | `/lib/systemd/system/` *(or `/usr/lib/systemd/system/`)* | **Package defaults** (`apt`, `dnf`). **Never edit directly**—updates overwrite changes! |

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **10. Systemd Services, Unit Files & Process Tracing — Page 2** · *Unit Anatomy, Overrides, `daemon-reload` & Custom Units*

## 🧠 Anatomy of a `.service` Unit File (`apache2.service`)

```ini
[Unit]
Description=The Apache HTTP Server
After=network.target remote-fs.target nss-lookup.target
Documentation=https://httpd.apache.org/docs/2.4/

[Service]
Type=forking
Environment=APACHE_STARTED_BY_SYSTEMD=true
ExecStart=/usr/sbin/apachectl start
ExecStop=/usr/sbin/apachectl graceful-stop
ExecReload=/usr/sbin/apachectl graceful
PrivateTmp=true
Restart=on-abort

[Install]
WantedBy=multi-user.target
```
* **`[Unit]` (Metadata & Dependencies):** `Description=` (shown in `status`), `After=` (boot order—wait until listed units start), `Requires=` / `Wants=` (hard vs. soft dependencies).
* **`[Service]` (Execution):** `Type=` (`simple` foreground, `forking` self-daemonizing, `oneshot` run-and-exit), `ExecStart=` / `ExecStop=` / `ExecReload=`, `Restart=` (`on-failure`, `on-abort`, `always`, `no`), `PrivateTmp=true` (isolated `/tmp`).
* **`[Install]` (Boot Integration):** `WantedBy=` (target like `multi-user.target` pulling service in on `systemctl enable`).

## 🛠️ Safely Editing, Overriding & Creating Custom Units

### Method A: Drop-in Override (Recommended) — `sudo systemctl edit apache2`
Creates `/etc/systemd/system/apache2.service.d/override.conf`. Only specify changed directives so you still receive upstream package updates. To replace `ExecStart`, clear it first with an empty line:

```ini
[Service]
ExecStart=
ExecStart=/usr/sbin/my-custom-start-command
```
### Method B: Full Override & Reverting
* **Full copy:** `sudo systemctl edit --full apache2` copies the vendor file to `/etc/systemd/system/apache2.service` (takes full precedence over `/lib/systemd/system/apache2.service`).
* **Revert:** `sudo systemctl revert apache2` deletes custom drop-ins/overrides and restores vendor defaults.

### Creating Your Own Custom Unit File
Save to `/etc/systemd/system/my-app.service` (tip: copy a simple existing file from `/lib/systemd/system/` instead of starting from scratch):

```ini
[Unit]
Description=My Custom Script
After=network.target

[Service]
ExecStart=/usr/local/bin/my-script.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

## ⚠️ Gotchas, Traps & `daemon-reload`

* **Golden Rule:** Never edit default unit files in `/lib/systemd/system/` directly—package updates overwrite them.
* **Why `sudo systemctl daemon-reload` matters:** Systemd caches unit files in memory. Run `daemon-reload` whenever you manually create, edit, or delete a unit file outside `systemctl edit` (which runs it automatically).
* **`daemon-reload` does NOT restart running services:** You must still run `sudo systemctl restart <unit>` for an active service to apply updated unit settings.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **10. Systemd Services, Unit Files & Process Tracing — Page 3** · *`systemctl` Search, Process Tracing & Checklists*

## ⚡ Quick Reference — `systemctl` Search & Listing Units

| Goal | Command |
| :--- | :--- |
| **List all running services** | `systemctl list-units --type=service --state=running` |
| **List all running units** *(services, sockets, timers, mounts, etc.)* | `systemctl list-units --state=running` |
| **Search running services by keyword** *(wildcard)* | `systemctl list-units --type=service '*docker*'` |
| **Search running services by keyword** *(grep)* | <code>systemctl list-units --type=service --state=running &#124; grep -i nginx</code> |
| **Check failed units** | `systemctl list-units --failed` |

## 🛠️ Finding Which Service/Unit Belongs to a Specific App

### Method A: Trace by Process ID (Most Reliable — App Currently Running)
1. Find the app's PID: `pgrep -a <app_name>`
2. Pass PID directly to `systemctl status`: `systemctl status <PID>`
3. Look at the top for the exact **unit name**, and next to `Loaded:` for the **unit file path** (e.g. `/usr/lib/systemd/system/sshd.service`).

### Method B: Search All Installed Unit Files (Even if Stopped or Disabled)
```bash
systemctl list-unit-files '*<app_name>*'
```

### Method C: Search Inside Unit Files (When Binary & Service Names Differ, e.g. `httpd` vs. `apache2`)
```bash
grep -rn "<app_name>" /etc/systemd/system/ /lib/systemd/system/ /usr/lib/systemd/system/ 2>/dev/null
```

### Inspecting the Unit File Once Found
```bash
systemctl cat <service_name>
```
Prints exact file path(s) and full active contents (including any drop-in overrides).

## 🎯 Active Revision Checklists

### Custom Unit Activation Checklist
1. Save the file to `/etc/systemd/system/my-app.service`.
2. Reload systemd's cached unit list: `sudo systemctl daemon-reload`.
3. Test immediately: `sudo systemctl start my-app` and `systemctl status my-app`.
4. Enable on boot: `sudo systemctl enable my-app`.

### Fast Troubleshooting Decision Flow
* **Service won't start or changed config on disk?** → Check `systemctl status <unit>` → verify `systemctl cat <unit>` → run `sudo systemctl daemon-reload` if unit file changed → `sudo systemctl restart <unit>` (or `reload`).
* **Unknown background daemon running?** → `pgrep -a <name>` → `systemctl status <PID>` → `systemctl cat <unit>`.
