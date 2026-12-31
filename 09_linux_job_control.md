# 09. Linux Job Control — Quick Revision Cheat Sheet

> **Series:** Linux Shell & Process Control · **Pages:** 2 (Front: States, Job ID vs. PID, Commands & Gotchas / Back: Workflows, Q&A & 2-Minute Drill)
> **Scope:** Managing Bash terminal jobs—foreground, background, stopped/suspended states, Job IDs (`%n`) vs. kernel PIDs, signals, `nohup`, `disown`, and `tmux`.

## ⚡ Quick Reference Card — Essential Commands & Shortcuts

| Action | Command / Shortcut | Signal Sent | What It Does |
| :--- | :--- | :--- | :--- |
| Start in background | `<command> &` | — | Launches job in background and returns prompt immediately |
| Pause foreground job | `Ctrl+Z` | `SIGTSTP` | Freezes active foreground job in memory (does **not** kill it) |
| Kill foreground job | `Ctrl+C` | `SIGINT` | Terminates active foreground job immediately |
| List shell jobs | `jobs` | — | Lists all jobs inside the current terminal session |
| List jobs + PIDs | `jobs -l` | — | Lists jobs along with their system-wide kernel PIDs |
| Resume in background | `bg` or `bg %<n>` | `SIGCONT` | Unpauses a stopped job and runs it in the background |
| Bring to foreground | `fg` or `fg %<n>` | `SIGCONT` | Moves a background or stopped job to the foreground |
| Stop a background job | `kill %<n>` | `SIGTERM` | Cleanly terminates job `<n>` from the background |

## 🧠 Core Concepts & Rules

### 1. The 3 States of a Job
| State | What It Means | Keyboard / Prompt | How Many at Once? |
| :--- | :--- | :--- | :--- |
| **Foreground** | Runs actively and owns your terminal | Prompt is locked until it finishes | Only **1** |
| **Background** | Runs behind the scenes | Prompt returns immediately | **Many** |
| **Stopped (Suspended)** | Frozen/paused mid-execution in memory | Prompt returns immediately | **Many** |

### 2. Job ID vs. PID & Reading `jobs -l`
Running `sleep 300 &` prints two numbers—because once backgrounded, `Ctrl+C` cannot reach it, so Bash hands you both handles:

```text
[1] 48215                      |  [1]-  48215 Running   sleep 300 &   (- = previous job)
 │    └── PID (system-wide)    |  [2]+  48302 Stopped   sleep 600     (+ = default / most recent job)
 └─────── Job ID (this shell)  |  (Plain fg or bg without %n targets the + job)
```
* **Job ID (`[1]`, used as `%1`):** Exists *only* inside your current terminal session (`fg %1`, `bg %1`, `kill %1`).
* **PID (`48215`):** System-wide kernel ID. Works from *any* terminal (`kill 48215`, `ps`, `pgrep`, `pkill`). In scripts, **`$!`** stores the PID of the most recent background job.

## ⚠️ Gotchas, Traps & Common Mistakes

1. **`Ctrl+C` vs. `Ctrl+Z`:** `Ctrl+C` **kills** the process; `Ctrl+Z` only **pauses** it in memory until you resume (`fg`/`bg`) or kill it.
2. **Backgrounding a running foreground job without pausing?** **Impossible directly.** While a job owns foreground, Bash isn't listening—press **`Ctrl+Z`** then **`bg`**. Zero-interruption alternative: new terminal tab, or **`tmux`** (`Ctrl+b c` new window, `Ctrl+b d` detach).
3. **Background jobs still print to screen:** `&` frees your keyboard, not `stdout`/`stderr`. Redirect output: `./my_script.sh > app.log 2>&1 &`.
4. **Interactive background jobs auto-pause:** If a background job reads keyboard input (like `vim` or password prompt), the OS freezes it (`Stopped (tty input)`). Bring forward with `fg`.
5. **Closing terminal kills background jobs (`SIGHUP`):** Jobs started with `&` die on close or SSH disconnect. Survive disconnect with **`nohup`** (`nohup ./backup.sh > backup.log 2>&1 &`), **`disown %1`**, or **`tmux`**.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **09. Linux Job Control — Page 2 (Back)** · *Practical Workflows, Q&A & 2-Minute Daily Drill*

## 🛠️ Practical Workflows

### Keeping Background Jobs Clean & Persistent
```bash
# Keep terminal clean by redirecting both stdout and stderr to a log
./my_script.sh > app.log 2>&1 &

# Launch a job immune to terminal close / SSH disconnect (SIGHUP)
nohup ./backup.sh > backup.log 2>&1 &

# Detach an already-running background job from the current shell
disown %1
```
* **Using `tmux` for serious long-running work:** Open new window (`Ctrl+b c`), detach safely (`Ctrl+b d`).

## 💡 Deep-Dive Q&A

* **Why does Bash print `[1] 48215` when starting a background job?** Once a job runs in the background, `Ctrl+C` can no longer reach it, so Bash immediately provides both its local shell Job ID (`%1`) and its kernel-wide PID (`48215`). *(In shell scripts, `$!` holds the last background PID.)*
* **Can you move a foreground job to the background without pausing it?** **No.** While a job holds the foreground, Bash cannot read new commands. You must briefly pause it with `Ctrl+Z` (`SIGTSTP`) and resume it in the background with `bg` (`SIGCONT`), or avoid interruption entirely using another terminal tab or `tmux`.

## 🎯 Active Recall Drill — Quick 2-Minute Daily Drill

Run these 6 steps from memory to keep your muscle memory sharp:

1. **Start foreground & pause:** `sleep 400` → press **`Ctrl+Z`**
2. **Start background & inspect:** `sleep 500 &` → **`jobs -l`**
3. **Resume paused job in background:** **`bg %1`** → `jobs` *(both show `Running`)*
4. **Start foreground & kill:** `sleep 600` → press **`Ctrl+C`**
5. **Bring background job to foreground & kill:** **`fg %1`** → press **`Ctrl+C`**
6. **Stop remaining background job directly:** **`kill %2`** → `jobs` *(empty)*
