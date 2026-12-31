# 13. `file`, `ldd` & ELF Binary Inspection — Quick Revision Cheat Sheet

> **Series:** Linux Binaries & Debugging · **Pages:** 4 (2 Duplex Sheets — P1: `file` / P2: `ldd` & Binutils / P3: `.so` & Symbol Versioning / P4: `ldd -v`, Tags & Recall)
> **Scope:** File type identification (`file`), shared library dependencies (`ldd`), `.so` ABI numbering & `libc.so.6` symbol versioning, dissecting `ldd -v`, and GNU Binutils (`readelf`, `objdump`, `nm`).

## ⚡ Quick Reference Card — `file` Flags Cheat Sheet

| Command | What It Does | When You Use It |
| :--- | :--- | :--- |
| `file <path>` | Identifies file type (does **not** follow symlinks) | Everyday inspection of unknown files |
| `file -L <symlink>` | Follows symlinks and inspects the target | Checking what a symlink points to |
| `file -b <path>` | Brief mode (no filename prefix) | Shell scripts and clean `grep` pipes |
| `file -i <path>` | Outputs MIME type & charset (`text/plain; charset=us-ascii`) | Checking encoding or web/API file types |
| `file -z <archive>` | Peeks inside compressed files (`.gz`, `.xz`, `.bz2`) | Inspecting archives without extracting |
| `file -s /dev/sda1` | Inspects block/special device files (needs `sudo`) | Checking partition filesystem types |

## 🧠 Part 1: `file` — File Type Identification

`file` inspects a file's **actual contents**—ignoring its filename extension—and tells you what kind of file it really is.

### How `file` Works (3 Checks in Order)
1. **Filesystem check:** Is it a directory, symbolic link, empty file, or device?
2. **Magic bytes check:** Reads the first few bytes (signature)—e.g. Linux executables start with `\x7fELF`, shell scripts start with `#!` (shebang).
3. **Text / language check:** If no binary signature is found, checks character encoding (`ASCII`, `UTF-8`) and language syntax (shell, Python, JSON, plain text).

### Core Commands

```bash
# Inspect an ELF binary, another binary, and a text file
file /bin/ls /usr/bin/env /etc/passwd

# Follow symlinks (-L) to inspect the target instead of the link itself
file /bin                    # /bin: symbolic link to usr/bin
file -L /bin                 # /bin: directory

# Brief mode (-b) — omit the filename prefix (great for scripts/pipes)
file -b /etc/passwd          # ASCII text
file -bL passwd_link         # Combine -b and -L
```

### Decoding ELF Binary Output (`file /bin/ls`) — 4 Key Terms
* **`ELF`:** Executable and Linkable Format (Linux's native compiled binary format).
* **`64-bit` / `x86-64` (or ARM `aarch64`):** CPU architecture. Useful for debugging `Exec format error`.
* **`dynamically linked` vs. `statically linked`:** Dynamically linked binaries rely on shared `.so` libraries; statically linked binaries bundle everything inside one standalone file.
* **`stripped` vs. `not stripped`:** `stripped` means debugging symbols were removed to save space.

## ⚠️ Key Note & Common Traps (`file`)

* **`/usr/bin/env` vs. `/usr/bin/ldd`:** `/usr/bin/env` is a compiled **ELF binary**, *not* a shell script (scripts merely invoke it in `#!/usr/bin/env bash`). `/usr/bin/ldd`, on the other hand, **is a shell script**.
* **Symlinks & block devices:** Without `-L`, `file` reports the symlink itself instead of its target. Block devices (`/dev/sda1`) need `-s` plus `sudo`.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **13. `file`, `ldd` & ELF Binary Inspection — Page 2 (Sheet 1 Back)** · *`ldd` Dependencies & GNU Binutils*

## ⚡ Quick Reference Card — `ldd` Flags Cheat Sheet

| Command | What It Does |
| :--- | :--- |
| `ldd <binary>` | Lists all resolved shared libraries (direct + transitive) |
| `ldd <path-to-lib.so>` | Traces what a shared library itself depends on |
| `ldd -v <binary>` | Shows per-file dependency tree and required symbol versions (`GLIBC_...`) |
| `ldd -u <binary>` | Lists unused direct dependencies (quiet output = clean binary) |
| `ldd -r <binary>` | Checks for missing functions/data objects (unresolved relocations) |
| <code>readelf -d &lt;bin&gt; &#124; grep NEEDED</code> | Safely lists only direct dependencies without running anything |

## 🧠 Part 2: `ldd` — Shared Library Dependencies

`ldd` (*List Dynamic Dependencies*) shows every shared library (`.so` / shared object) a dynamically linked program or library needs in order to run.

### Core Commands

```bash
ldd /bin/ls                         # 1. Trace all shared libraries for an executable
ldd /lib64/libselinux.so.1          # 2. Trace dependencies for a .so library directly (transitive)
ldd -v /bin/ls                      # 3. Verbose: who pulls in whom + required symbol version tags
ldd -u /bin/ls                      # 4. Check unused direct dependencies (quiet = clean binary)
```

### Reading `ldd` Output

```text
linux-vdso.so.1 (0x00007f87f28b2000)
libselinux.so.1 => /lib64/libselinux.so.1 (0x00007f87f283b000)
libc.so.6 => /lib64/libc.so.6 (0x00007f87f2635000)
/lib64/ld-linux-x86-64.so.2 (0x00007f87f28b4000)
```

* **Left side (`libc.so.6`):** The library name (`SONAME`) the binary asked for.
* **Right side (`=> /lib64/libc.so.6`):** Resolved file path on disk. (`=> not found` means a missing library error.)
* **Hex address (`(0x00007f...)`):** Memory load address (randomized each run via **ASLR**).
* **`linux-vdso.so.1`:** Virtual library injected directly by the Linux kernel into RAM (not a real file on disk).
* **`/lib64/ld-linux-x86-64.so.2`:** The dynamic linker/loader itself, which loads all other `.so` files before the program starts.

## ⚠️ Security Rule: Never Run `ldd` on Untrusted Binaries

`ldd` invokes the dynamic linker and can **execute arbitrary code** on a maliciously crafted binary. For untrusted files, passively inspect ELF headers instead:

```bash
readelf -d /bin/ls | grep NEEDED
```

## 🛠️ Part 5: Bonus Binary Inspection Tools (`readelf`, `objdump`, `nm`)

These GNU Binutils tools act like X-ray machines for ELF binaries and `.so` libraries:

| Command | Stands For | What It Shows | Why It's Useful |
| :--- | :--- | :--- | :--- |
| `readelf -d <bin>` | Read ELF (`-d` dynamic) | Direct `.so` dependencies (`NEEDED`) | Safe alternative to `ldd` for untrusted binaries |
| `readelf -Ws <lib>` | Read ELF (`-W` wide, `-s` symbols) | Full symbol table inside a library | Seeing `@` and `@@` versions side-by-side in `libc.so.6` |
| `objdump -T <bin>` | Object Dump (`-T` dynamic symbols) | External functions + version tags | Finding which exact functions require `GLIBC_2.38` |
| `nm -D <bin>` | Names (`-D` dynamic symbols) | Clean list of dynamic function names | Shortest way to inspect `stat@GLIBC_2.33` in `/bin/ls` |

* **Why uppercase `-T` and `-D`?** System binaries like `/bin/ls` are `stripped`, so their regular symbol tables (`-t`) are empty—only their **dynamic symbol tables** (`-T` / `-D`) remain.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **13. `file`, `ldd` & ELF Binary Inspection — Page 3 (Sheet 2 Front)** · *`.so` Numbering, `libc.so.6` & Symbol Versioning*

## 🧠 Part 3: Deep Dive — `.so` Numbering & Symbol Versioning

### 1. What Does the Number in `libselinux.so.1` Mean?
The `1` is the library's major **ABI** (*Application Binary Interface*) compatibility version. Together, `libselinux.so.1` is the **SONAME** (*Shared Object Name*).
* **Same number (`1`):** Safe drop-in update (backward-compatible).
* **New number (`2`):** Breaking change; `.so.1` and `.so.2` can coexist on disk.

Most libraries use a **three-tier symlink pattern**:

| Tier | Example | What It Is | Used By |
| :--- | :--- | :--- | :--- |
| **Real name** | `libcap.so.2.69` | Actual compiled ELF file | OS filesystem |
| **SONAME** | `libcap.so.2` | Symlink → `libcap.so.2.69` | Programs at runtime (`ldd`) |
| **Linker name** | `libcap.so` | Symlink → `libcap.so.2` | Compiler at build time (`-lcap`) |

### 2. The `libc.so.6` Paradox (Backward vs. Forward Compatibility)
Even though `libc.so.6` has kept the same filename since **1997**, glibc releases new minor versions (`2.31`, `2.34`, `2.38`, `2.40`...) that add new functions and update existing ones:

| Direction | Result | Why? |
| :--- | :--- | :--- |
| **Old binary → New server** | **Works** | Newer `libc.so.6` keeps all older symbol version tags for backward compatibility. |
| **New binary → Old server** | **Crashes** | Older `libc.so.6` lacks newer tags (`version 'GLIBC_2.38' not found`). |

* **How developers fix glibc mismatches in production:**
  1. Build on the oldest distro you support (e.g., inside an older Docker container).
  2. Ship inside a container (Docker/Podman) with its own matching libraries.
  3. Compile statically (e.g., using `musl libc`).
* **Critical Warning:** Never manually overwrite `/lib64/libc.so.6` on a live server—it can brick the OS.

### 3. Minor Version Evolution (`@` vs. `@@`) Without Breaking `.so.6`
When glibc updates an existing function, it does not overwrite the old one—it keeps multiple versions side-by-side inside `libc.so.6`:
* **`@` (single at-sign):** Older compatibility version kept alive so old binaries never break (e.g. `memcpy@GLIBC_2.2.5`).
* **`@@` (double at-sign):** Current default version automatically bound to newly compiled programs (e.g. `memcpy@@GLIBC_2.14`).

### 4. Is Symbol Versioning Only for glibc?
**No.** It is a standard Linux ELF / GNU linker feature used by many major libraries:
* `libstdc++.so.6` (`GLIBCXX_3.4.32`), `libssl.so.3` (`OPENSSL_3.0.0`), `libsystemd.so.0`, `libz.so.1`, `libgcc_s.so.1` (`GCC_3.0`), `libselinux.so.1` (`LIBSELINUX_1.0`), `libpcre2-8.so.0` (`PCRE2_10.47`).
* Libraries **without** symbol versioning (like `libcap.so.2` or `musl`) either bump their `.so` number on breaking changes or fail with `undefined symbol`.

## 💡 5. Why Not Just Bump to `libc.so.7`?

Core libraries avoid major `.so` bumps to prevent four major problems:
1. **The Diamond Dependency Problem:** One process cannot safely load both `libc.so.6` and `libc.so.7` into the same memory space (conflicting `malloc`/`free` and global state would crash the app).
2. **Ecosystem Recompile Avalanche:** Bumping `libc` forces tens of thousands of packages, drivers, and extensions across every distro to be rebuilt together.
3. **Security & RAM Efficiency:** One `libc.so.6` file means one copy shared in RAM and one codebase to patch for security fixes.
4. **Longevity of Pre-Compiled Binaries:** Closed-source apps, games, and legacy binaries from 10+ years ago keep running without recompilation.

<div class="page-break" style="page-break-before: always; break-before: page;"></div>

> **13. `file`, `ldd` & ELF Binary Inspection — Page 4 (Sheet 2 Back)** · *Dissecting `ldd -v`, Symbol Tags & Recall Drills*

## 🧠 Part 4: Dissecting `ldd -v /bin/ls` & Symbol Tags

### Reading a Version Line

```text
libc.so.6       (GLIBC_2.33)              =>   /lib64/libc.so.6
   │                  │                              │
Library name    Required symbol version        Actual file on disk
requested       tag inside that library        providing that tag
```

* **Why `ALL_CAPS`?** Standard Linux convention (`LIBRARY_VERSION`) so version tags stand out from lowercase C function names.
* **Find the minimum glibc required by a binary:**

```bash
ldd -v /bin/ls | grep -oE 'GLIBC_[0-9.]+' | sort -Vu | tail -n 1
```

## 💡 Deep-Dive Q&A — Interesting Details in `ldd -v /bin/ls`

* **Why was `libcap.so.2` missing under `/bin/ls`?** `libcap.so.2` does not use symbol versioning, so it has no version tags to list under `Version information:` (it still shows up in `readelf -d /bin/ls | grep NEEDED`).
* **Why did `libpcre2-8.so.0` and `libgcc_s.so.1` appear?** `/bin/ls` doesn't call them directly—`libselinux.so.1` pulls them in (`PCRE2` handles SELinux path regexes).
* **What are the non-numeric safety guard tags?**
  * **`GLIBC_ABI_DT_RELR`** — Binary uses compressed relocation tables (`DT_RELR`); prevents older loaders from crashing unpredictably.
  * **`GLIBC_ABI_GNU2_TLS`** — Requires a loader supporting newer thread-local storage.
  * **`GLIBC_PRIVATE`** — Internal symbols strictly between `libc.so.6` and `ld-linux-x86-64.so.2` so both always match the exact same glibc build.
* **Do programmers specify versions manually?** **No.** You write normal code (`printf(...)`). At compile/link time, the linker automatically picks the `@@` default version and stamps it into the ELF binary. At runtime, the dynamic loader reads those stamps automatically. *(Rare manual overrides exist: `__asm__(".symver ...")` at compile time and `dlvsym()` at runtime.)*
* **Why track per-function tags instead of linking to "latest glibc"?**
  1. **Protects today's binary from future changes:** Stamping `stat@GLIBC_2.33` freezes that exact implementation so a future `stat@@GLIBC_2.46` won't break your existing binary.
  2. **Exact string matching, not math:** The dynamic loader has no concept of `>=`; it checks that every required tag string exists in the `.so` file and matches `(function, tag)` pairs directly.
  3. **Avoids artificially locking out older systems:** Each tag represents a function's last-changed version. If a program only uses basic functions unchanged since `2002` (`GLIBC_2.2.5`), it doesn't unnecessarily demand `GLIBC_2.40` and can run on older servers.

## 🎯 Active Recall Drills (Test Yourself Before Checking Answers)

| # | Drill Prompt | Exact Answer / Command |
| :-: | :--- | :--- |
| **1** | Inspect symlink target type without printing filename prefix. | `file -bL <symlink>` |
| **2** | Safely list direct `.so` dependencies of an untrusted binary. | <code>readelf -d &lt;bin&gt; &#124; grep NEEDED</code> |
| **3** | Find the minimum glibc version tag required by `/bin/ls`. | <code>ldd -v /bin/ls &#124; grep -oE 'GLIBC_[0-9.]+' &#124; sort -Vu &#124; tail -n 1</code> |
| **4** | View `@` and `@@` symbol versions side-by-side inside `libc.so.6`. | `readelf -Ws /lib64/libc.so.6` |
| **5** | Find which exact functions require `GLIBC_2.38` in a stripped binary. | `objdump -T <bin>` *(or shortest list: `nm -D <bin>`)* |
| **6** | Explain why `file` needs `-L` for `/bin` and why `objdump`/`nm` need uppercase `-T`/`-D`. | `-L` follows symlinks to target; stripped binaries lack `-t` tables so only dynamic `-T`/`-D` tables remain. |
