---
title: "What happens when you type ls: from the terminal to system calls"
description: "The two simplest commands in Linux, taken apart floor by floor: the shell, system calls, the page cache, ext4 and XFS, LVM and the disk, locks, SELinux, polkit and Tetragon. Plus why you shouldn't run ls -l in a directory with a million files."
pubDate: 2026-12-21
tags: [linux, security, file-systems, devops]
draft: false
translationOf: co-sie-dzieje-gdy-wpiszesz-ls
levels:
  - name: "Surface"
    audience: "For anyone who makes decisions about servers but doesn't log in to them every day"
    body: |
      You type `ls -l`, then `echo text > file`. Two commands every admin types hundreds of times a day. Underneath, a terminal emulator, a shell, a library loader, several dozen system calls, an in-memory page cache, a file system journal, disk queues and up to three independent mechanisms asking whether you are allowed to do this at all go to work.

      The text has four levels, and each goes deeper. The first says what this means for a company. The second goes through the terminal, the shell and the `ls` program. The third deals with writing: when data is really on disk, and what happens when two processes write and read at once. The fourth is the kernel and what lies beneath it: VFS, ext4 and XFS, LVM, partitions and the disk, locks, the order of permission checks, SELinux, polkit and Tetragon. I explain every term the first time I use it. Examples from my own server and homelab are in separate boxes.

      <figure>
      <img src="/media/blog/co-sie-dzieje-gdy-wpiszesz-ls/linux-naglowek.jpg" alt="Illustration: a cross-section of a house with a keyboard for a roof, a small white robot carrying a sheet of paper walks down the stairs past cogwheels and a cabinet, with a red disk on the bottom floor" loading="lazy">
      <figcaption>One command, several floors. Most of them only become visible through strace.</figcaption>
      </figure>

      Every Linux system has a kernel: the one program with direct access to disks, memory and other devices. All other programs, `ls` included, never touch files or the disk themselves. They ask the kernel to do it, and such a request is a system call <a class="ref" href="#source-1">[1]</a> <a class="ref" href="#source-2">[2]</a>. The kernel does the same things in the same order every time: it checks whether you are allowed, reads the directory, and on a write puts the data in memory and only later writes it to disk. Each of these steps has an effect a company can see, even without knowing the terminal.

      **First the kernel checks whether you are allowed.** It starts with the classic permissions for owner, group and others. Only if those allow it does it ask SELinux or another security module <a class="ref" href="#source-3">[3]</a>. SELinux is easiest to picture as a label maker: every process and every file has a label stuck to it, and the policy says what a process with one label may do with a file carrying another <a class="ref" href="#source-4">[4]</a>. On RHEL, SELinux is enabled in enforcing mode by default <a class="ref" href="#source-4">[4]</a>, and on Fedora too: on my machine `getenforce` returns `Enforcing`. Sometimes you need to switch it to permissive for a while, for example during a server migration. The policy then blocks nothing and only logs what it would have blocked <a class="ref" href="#source-5">[5]</a>. Before you go back to enforcing, check the file labels, because according to the SELinux manual mislabelled files are a common source of problems <a class="ref" href="#source-5">[5]</a>. You can fix individual directories with `restorecon` <a class="ref" href="#source-6">[6]</a>, and the whole system at reboot, after creating the file `/.autorelabel` <a class="ref" href="#source-5">[5]</a>. Anyone who turns SELinux off for good “because it got in the way” removes a second layer of protection from every service on the server.

      **Then the kernel reads the directory.** With a few dozen files you won't notice. A directory with hundreds of thousands of files (logs, thumbnails, mail queues) can turn a plain `ls -l` into a minute of grinding the disk or the network, because for every file the kernel separately reads its metadata, that is, data about the file: owner, permissions, size, dates. On my machine `ls -l` in a directory of 100,000 files makes over 300,000 system calls and takes 14 times longer than plain `ls`, and that is a local disk. On a network share every file can mean a separate request to the server <a class="ref" href="#source-7">[7]</a>. Usually this is the result of a design where everything lands in one directory, and it is cheaper to fix in the application (subdirectories by date or prefix) than to fight fires later.

      **On a write, “saved” does not mean “on disk”.** When a program writes a file and gets confirmation from the kernel, the data is usually still in RAM. It reaches the disk several seconds or several dozen seconds later. According to the `write(2)` man page, a successful `write()` guarantees nothing about data being on disk <a class="ref" href="#source-8">[8]</a>, and `close(2)` makes the same reservation about `close()` <a class="ref" href="#source-9">[9]</a>. By default the kernel writes out “dirty” data, that is, changed but not yet written, once it is older than 30 seconds, and it checks every 5 seconds <a class="ref" href="#source-10">[10]</a>. A power cut in that window means lost data. Databases and well-built applications force the write with a separate call, `fsync()`. A script that copies a file and immediately unplugs the disk may not.

      **At the very bottom is the disk, and you choose its layout once.** The file system, that is, the way files and directories are arranged on disk, and the split into partitions are decided when the server is installed. They are hard to change later. XFS, the default file system of Fedora Server <a class="ref" href="#source-11">[11]</a>, can be grown on the fly. Shrinking it is practically impossible: there is only an experimental way to give back free space from the end <a class="ref" href="#source-12">[12]</a>. ext4 can be shrunk, but only when unmounted <a class="ref" href="#source-13">[13]</a>. LVM, a layer that joins disks and partitions into flexible volumes, lets you add space without moving partitions <a class="ref" href="#source-14">[14]</a>. If the server may one day have to give up space to another service, plan for it at installation.

      Two tools from the introduction stand beside this path, and clients ask about them often. **Polkit** decides whether an ordinary user may ask a system service for something privileged, such as mounting a USB stick <a class="ref" href="#source-15">[15]</a>. It plays no part in a plain `ls` or a file write. **Tetragon** watches the kernel and reacts: it sees who opens `/etc/shadow` and can stop such a process <a class="ref" href="#source-16">[16]</a>. I describe both on level 4.
  - name: "Dive"
    audience: "For the technical person in a company who knows the terminal but doesn't look inside the kernel"
    body: |
      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/linux-layers.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/what-happens-when-you-type-ls/linux-layers.svg" alt="Diagram: five layers from the keyboard to the disk. The terminal and pty, the bash shell, the ls program or the echo builtin, system calls, the kernel with VFS, the file system and the block layer" loading="lazy"></a>
      <figcaption>Both commands pass through the same floors and differ in what they do on each of them.</figcaption>
      </figure>

      ### The terminal and the shell

      <aside class="ramka ramka-pojecie">
      <p class="ramka-tytul">Concept: user space and the kernel</p>

      A processor has at least two modes of operation. In kernel mode everything is allowed: touching hardware, all of memory, the process tables. Only the kernel runs there. Ordinary programs, that is, the terminal emulator, bash and `ls`, run in user space: each in its own piece of memory, with no access to hardware or to the memory of other processes <a class="ref" href="#source-17">[17]</a>.

      A program crosses to the kernel side only through a system call. It usually doesn't do this by itself but through a function in the C library, which switches the processor to kernel mode and comes back when the work is done <a class="ref" href="#source-1">[1]</a>. These crossings are exactly what `strace` shows. In this section I mark at each step which side it happens on.

      </aside>

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/interactive/terminal.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/what-happens-when-you-type-ls/linux-terminal.svg" alt="Sequence diagram: from typing ls -l to the result on screen. The user-space programs are the terminal emulator, bash and ls, while the pseudoterminal and the kernel with its processes and files are on the kernel side. The emulator writes to the master side of the pseudoterminal, bash reads from the slave side and calls clone, the kernel starts ls through execve, ls calls getdents64 and statx and writes the result to descriptor 1, the emulator reads it from the master side and draws the characters, and bash learns from wait that ls has finished" loading="lazy"></a>
      <figcaption>Blue marks user-space programs, green marks parts of the kernel. A program crosses to the green side only through system calls.</figcaption>
      </figure>

      **The keypress reaches the emulator (user space).** GNOME Terminal, Konsole and tmux are programs like any other. They receive an event from the keyboard and write the character to a pseudoterminal.

      **The pseudoterminal passes the characters on (kernel).** A terminal used to be a separate device connected by a cable. A pseudoterminal is its software version inside the kernel: a pair of virtual character devices, master and slave. Whatever the emulator writes on the master side, the program on the slave side reads as if someone were typing at an ordinary terminal <a class="ref" href="#source-18">[18]</a>. In between sits the kernel's terminal layer. By default it runs in canonical mode and hands data to the program only after a whole line, ended with Enter. A program can turn this mode off and receive every character at once <a class="ref" href="#source-19">[19]</a>. The same layer turns Ctrl+C into a `SIGINT` signal for the foreground processes before bash even sees the character <a class="ref" href="#source-18">[18]</a> <a class="ref" href="#source-19">[19]</a>. That is why Ctrl+C interrupts `ls` even though `ls` doesn't read the keyboard.

      **Bash reads and splits the line (user space).** Interactive bash reads input through the readline library. That is where line editing, history and Emacs-like shortcuts come from <a class="ref" href="#source-20">[20]</a>. After Enter, bash splits the line into words and only then expands variables and wildcards <a class="ref" href="#source-20">[20]</a>. So the asterisk in `ls *` never reaches `ls`. The program gets a ready list of names, which ends badly in a directory with a million files (more on this below).

      **Bash looks for the command (user space).** Before it starts looking, it substitutes aliases, that is, shortcuts defined by the user or the distribution <a class="ref" href="#source-20">[20]</a>. After that the order is fixed: shell functions first, then commands built into bash itself (builtins), and finally the directories in `$PATH`. Bash remembers the paths it found in a hash table, so it doesn't have to search `$PATH` every time <a class="ref" href="#source-21">[21]</a>. You can check with one command: `type echo ls`. On many distributions `ls` turns out to be an alias with `--color=auto`, which will matter in a moment.

      **Here the two commands from the introduction part ways.**

      - `echo` is a bash builtin <a class="ref" href="#source-20">[20]</a>. The shell calls `write()` itself, and that is the only crossing into the kernel. There is no new process.
      - `ls` is a separate program from the coreutils package, usually `/usr/bin/ls`. Bash asks the kernel for a new process through `fork()` (in glibc since version 2.3.3 this is really `clone()` <a class="ref" href="#source-22">[22]</a>). A copy of bash appears, the child process. The child calls `execve()`, and the kernel replaces the bash code in it with the code of `ls` <a class="ref" href="#source-23">[23]</a>. Meanwhile bash waits for the command to finish <a class="ref" href="#source-20">[20]</a>.

      **The shell performs the redirection before the command starts (user space, through the kernel).** A process sees every open file as a descriptor, a small number that is an index into the process's table of open files <a class="ref" href="#source-24">[24]</a>. Number 0 is standard input, 1 is standard output, 2 is standard error. `> file` creates the file if it doesn't exist, and if it does, truncates it to zero <a class="ref" href="#source-25">[25]</a>. Technically this is `openat()` with the flags `O_WRONLY|O_CREAT|O_TRUNC`, followed by `dup2()`, which attaches the new descriptor to number 1 <a class="ref" href="#source-26">[26]</a>. For `ls > file` this happens in the child process before `execve()`. By default descriptors survive `execve()` <a class="ref" href="#source-23">[23]</a>, so `ls` writes to the file and has no idea it isn't a terminal.

      **The result comes back the same way.** `ls` writes to descriptor 1, that is, to the slave side of the pseudoterminal (kernel). The emulator reads it from the master side <a class="ref" href="#source-18">[18]</a> and draws the characters on screen (user space). When `ls` finishes, the kernel wakes the waiting bash, which prints a new prompt.

      ### What ls does

      The `ls` code in coreutils opens the directory with `opendir()` and reads the entries with `readdir()` <a class="ref" href="#source-27">[27]</a>. These are C library functions and run in user space. They go down to the kernel through system calls, and those are visible in `strace`. This is `strace ls -l` on my server (Fedora 45, coreutils 9.11), abridged:

      ```
      execve("/usr/bin/ls", ["ls", "-l"], ...) = 0
      openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3
      openat(AT_FDCWD, "/lib64/libselinux.so.1", O_RDONLY|O_CLOEXEC) = 3
      openat(AT_FDCWD, "/lib64/libcap.so.2", O_RDONLY|O_CLOEXEC) = 3
      openat(AT_FDCWD, "/lib64/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
      ...
      statfs("/sys/fs/selinux", {f_type=SELINUX_MAGIC, ...}) = 0
      ...
      getdents64(3, ...)       directory entries in batches, until it returns 0
      statx(...)               separately for every file
      lgetxattr(...)           and the extended attributes of every file
      write(1, ...)
      exit_group(0)
      ```

      More than half of the calls are the program starting up. Before the `ls` code runs, the loader (`ld.so`) finds and loads the shared libraries the program needs <a class="ref" href="#source-28">[28]</a>: it reads `/etc/ld.so.cache` and maps the libraries into memory with `mmap`. `ls` links against `libselinux`, so right after starting it checks whether SELinux is present on the system. In a directory with a single file, `strace -c ls -l` counted about 130 calls on my machine, 22 of them `mmap`. The number depends on the machine, so treat it as an order of magnitude.

      For the redirection you will see what I described above. With `echo`, which runs in the shell itself, bash opens the file, sets the old stdout aside under descriptor 10, attaches the file to 1, writes, and restores the old stdout (`strace` output from my server, abridged, with the file name and text translated):

      ```
      openat(AT_FDCWD, "file", O_WRONLY|O_CREAT|O_TRUNC, 0666) = 3
      fcntl(1, F_DUPFD, 10)             = 10
      dup2(3, 1)                        = 1
      close(3)                          = 0
      write(1, "text\n", 5)             = 5
      dup2(10, 1)                       = 1
      close(10)                         = 0
      ```

      `getdents64()` reads many directory entries into a buffer at once and, since Linux 2.4, also gives the file type in the `d_type` field <a class="ref" href="#source-29">[29]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Did you know</p>

      The `getdents64()` man page opens with the sentence “These are not the interfaces you are interested in”. Star Wars fans will hear a familiar line, and the point is simple: use `readdir()` from the C library, not the system call directly <a class="ref" href="#source-29">[29]</a>.

      </aside>

      `ls` fetches metadata with `statx()`, a call from Linux 4.11 <a class="ref" href="#source-30">[30]</a>. The old `stat()` dates back to the first version of Unix from 1971 and always returns the full set of fields, even when a program needs just one, which can be expensive <a class="ref" href="#source-31">[31]</a>. `statx()` takes a mask, and `ls` asks only for what it needs. When it has to ask at all, it asks at least for the type and permissions, and for `-l` also for the link count, size, time, owner and group <a class="ref" href="#source-27">[27]</a>.

      Extended attributes (xattr), which `ls -l` also reads, are additional name and value pairs attached permanently to a file <a class="ref" href="#source-32">[32]</a>. In one of them, `security.selinux`, SELinux keeps the file's label <a class="ref" href="#source-32">[32]</a> <a class="ref" href="#source-5">[5]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Did you know</p>

      To `stat` a file you need no permissions on the file itself. You need search permission (`x`) on every directory in the path <a class="ref" href="#source-30">[30]</a>.

      </aside>

      ### Why you don't run ls -l in a directory with a million files

      In a large directory `ls -l` pays in the same order in which it works: the kernel reads the directory, `ls` sorts the names, and then it asks the kernel for the metadata of every file. Before any of that starts, the shell can cause trouble of its own.

      **Reading the directory (kernel, file system).** Two terms first. Every file has an inode, a structure with metadata: type, owner, permissions, size, dates and information about where the data lies <a class="ref" href="#source-33">[33]</a>. The name is not in the inode. A directory is a separate list of “name and inode number” entries. `getdents64()` returns these entries in batches, and what it costs depends on how the file system stores the directory.

      ext4 has a directory index (htree), a tree keyed by name hashes <a class="ref" href="#source-34">[34]</a>. XFS changes format as the directory grows. A small directory fits in the inode itself, then it gets one block outside the inode, then blocks with a separate index (leaf, node), and when the block map no longer fits in the inode, a B+tree <a class="ref" href="#source-35">[35]</a>. In both cases the tree lets the file system find one name without reading the whole directory, so it speeds up an `open` or `stat` of a specific file. A full listing still has to read every entry.

      **Sorting (user space).** By default `ls` sorts alphabetically <a class="ref" href="#source-36">[36]</a>. To sort, it must first read all the names into memory. On a terminal it also arranges them in columns, and that too requires all the names, because it has to know their widths. Before you see the first line, `ls` reads the whole directory. The coreutils code has one narrow exception: one name per line, no sorting, no `-s` and no `-R`. Then `ls` prints each name at once and uses a constant amount of memory, and the comment in the code gives directories with “many (millions)” of entries as the reason <a class="ref" href="#source-27">[27]</a>. In practice this is `ls -1U`. Plain `ls -f` (that is, `-a -U` <a class="ref" href="#source-36">[36]</a>) still makes columns on a terminal.

      **The metadata of every file (kernel).** This is the most expensive step. `-l`, sorting by time (`-t`), by size (`-S`) and `-s` require a `statx()` on every entry <a class="ref" href="#source-27">[27]</a>. A million files means a million system calls and reading a million inodes, often scattered across the disk. Colours and `-F` look cheap but aren't. `-F` has to know whether a regular file is executable, so it runs `statx` on every regular file. Colours do the same when they highlight executables or files with the setuid and setgid bits <a class="ref" href="#source-27">[27]</a>, and that is the default `dircolors` configuration, on Fedora too. The only thing that comes for free is the file type itself, in the `d_type` field along with the entries from `getdents64()`. So the cheap options are the ones that need only the type: `-p` and `--file-type` <a class="ref" href="#source-27">[27]</a> <a class="ref" href="#source-36">[36]</a>. Only some file systems fully support `d_type` (among them ext4 and Btrfs); on the others a program has to expect the value “unknown” and then run `stat` <a class="ref" href="#source-29">[29]</a>. XFS in its current format always stores the file type in the directory: with metadata checksums (the default) the `ftype` option cannot be turned off <a class="ref" href="#source-37">[37]</a>.

      On NFS, a network file system, every `stat` can mean a request to the server. The NFS client has two ways to read a directory: `READDIR` returns just the entries, and `READDIRPLUS` returns them together with the attributes of each file. By default it chooses between them with a heuristic: it watches how often the process uses the extra attributes <a class="ref" href="#source-7">[7]</a>. The mount option `rdirplus=force` always forces `READDIRPLUS`, and `nordirplus` turns it off. The manual adds that some applications perform better when the client uses only `READDIR` <a class="ref" href="#source-7">[7]</a>.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">From my server: 100,000 files on XFS</p>

      I measured these steps on my server (Fedora 45, XFS): a directory with 100,000 empty files, data in the page cache (described on level 3), output redirected to `/dev/null`, the median of five runs, default colours from `dircolors`. The times are in the chart below. `ls --color=always` made 100,000 `statx` calls, as many as `ls -l`, and took about 6 times longer than plain `ls`. `ls -F` came out similar: 0.124 s. The first time I measured over ssh without a terminal. `ls` then treated the terminal as unknown and didn't colour anything at all, so colours came out free. Fact-checking this text caught the mistake.

      Memory: `ls` used about 27 MB and `ls -f` about 2.2 MB, because with output going to `/dev/null` it wrote one name per line and hit the narrow streaming case in the coreutils code.

      `strace -c ls -l` in this directory: 100,001 `statx` calls, 99 `getdents64` calls and over 301,000 system calls in total. Three for every file, because besides `statx`, `ls -l` also reads extended attributes. That is where the dot after the permissions comes from (`-rw-r--r--.`): the coreutils manual explains that it marks a file with a security context and no other alternate access method, while `+` marks, for example, an ACL <a class="ref" href="#source-38">[38]</a>. `xfs_info` shows `ftype=1` on my machine, so `ls` gets the file type itself without a `stat`.

      </aside>

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/linux-ls-times.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/what-happens-when-you-type-ls/linux-ls-times.svg" alt="Bar chart of run time in a directory with 100,000 files on XFS: ls -f 0.012 s, ls 0.024 s, ls --color=always 0.149 s, ls -l 0.343 s" loading="lazy"></a>
      <figcaption>Sorting costs almost nothing. The time goes on <code>statx</code> for every file: with colours, because <code>ls</code> checks whether the file is executable, and even more so with <code>-l</code>.</figcaption>
      </figure>

      All of this is on a local disk with the data in cache. With a cold cache or on NFS every `statx` may wait for the disk or the network.

      **The wildcard (the shell, before `ls` starts).** `ls *` or `rm *` breaks earlier, still inside bash. The shell expands the asterisk, so hundreds of thousands of names end up in the arguments of `execve()`. The kernel limits the total size of the arguments and environment (on a typical architecture to a quarter of the stack limit) and returns the error `E2BIG`, “Argument list too long” <a class="ref" href="#source-23">[23]</a>.

      **Creating files (kernel, file system).** Masses of files cost something on writes too. At `mkfs` time ext4 creates one inode per fixed number of bytes, and you can't change that ratio later <a class="ref" href="#source-39">[39]</a>. Millions of small files can use up all the inodes while there is still plenty of space on the disk. Creating a file then fails with `ENOSPC` <a class="ref" href="#source-24">[24]</a>, the same error as for a full disk, while `df -h` shows free gigabytes. You can check with `df -i`. XFS allocates inodes dynamically, in chunks of 64, and limits them only by a percentage of space set at `mkfs` time (`maxpct`) <a class="ref" href="#source-35">[35]</a> <a class="ref" href="#source-37">[37]</a>. On my machine `df -i` shows 195 million possible inodes, of which 692,000 are in use.

      What to do instead of `ls -l` and a wildcard:

      - `ls -1U | head`, to see anything without waiting for the whole directory,
      - `find directory -maxdepth 1 -name '*.log'` to filter without a shell wildcard <a class="ref" href="#source-40">[40]</a>,
      - `find ... -exec command {} +` instead of `command *`, because `find` splits the list into batches that fit within the limit <a class="ref" href="#source-40">[40]</a>,
      - in the application: subdirectories by date or prefix, before the directory grows.

      ### How to see it for yourself

      - `strace ls` shows every system call, `strace -c ls` counts them, and `strace -e trace=%file ls` leaves only those with a file name <a class="ref" href="#source-41">[41]</a>.
      - `strace -f -e trace=openat,fcntl,dup2,close,write bash -c 'echo text > file'` shows the redirection (`-f` follows child processes too) <a class="ref" href="#source-41">[41]</a>.
      - `ltrace -c ls` shows the same thing one floor up: calls to library functions instead of system calls. On my Fedora 45 it shows, among others, `readdir`, `strcoll` during sorting, and `malloc`.
  - name: "Depth"
    audience: "For administrators and for programmers who write things that write files"
    body: |
      ### Writing is asynchronous

      `echo text > file` ends with a call to `write()`. The kernel copies the bytes into the page cache, the part of RAM where it keeps copies of pieces of files. It marks the changed page as dirty and returns to the program at once <a class="ref" href="#source-42">[42]</a>. Kernel threads called flushers write it to disk later. When is decided by four parameters in `/proc/sys/vm` <a class="ref" href="#source-43">[43]</a>:

      - `dirty_writeback_centisecs`: how often the flusher wakes up, 5 s by default,
      - `dirty_expire_centisecs`: after how long dirty data is “too old” and goes to disk, 30 s by default,
      - `dirty_background_ratio`: the share of dirty memory at which the flusher starts writing in the background, 10% by default,
      - `dirty_ratio`: the share at which the process generating the writes has to write to disk itself, 20% by default.

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/interactive/write.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/what-happens-when-you-type-ls/linux-async-write.svg" alt="Sequence diagram of an asynchronous write. The process calls write, the kernel copies the bytes into the page cache, marks the page as dirty and returns 5 at once. Every 5 seconds the flusher looks for dirty pages older than 30 seconds and writes them to disk in the background. When the process calls fsync, the kernel writes the data immediately and returns only after the disk confirms" loading="lazy"></a>
      <figcaption><code>write()</code> returns when the data is in RAM. It reaches the disk on the flusher's next pass, or at once when the process calls <code>fsync()</code>.</figcaption>
      </figure>

      The defaults are in the kernel code <a class="ref" href="#source-10">[10]</a>, and a distribution may override them. Check with `sysctl vm.dirty_expire_centisecs`, and see how much dirty data is waiting right now with `grep -E 'Dirty|Writeback' /proc/meminfo`.

      How to be sure the data is on disk:

      - `fsync(fd)` pushes the file's data and metadata to the device and waits until the device confirms the write. `fdatasync()` skips metadata that isn't needed to read the data <a class="ref" href="#source-44">[44]</a>.
      - `O_SYNC` at open time works as if every `write()` were followed by `fsync()`, and `O_DSYNC` as if by `fdatasync()` <a class="ref" href="#source-24">[24]</a>.
      - `O_DIRECT` bypasses the page cache but by itself gives no durability guarantee. For that you also need `O_SYNC` <a class="ref" href="#source-24">[24]</a>.
      - The documentation calls `sync_file_range()` “extremely dangerous”, because it doesn't write metadata and gives no guarantees after a crash <a class="ref" href="#source-45">[45]</a>.

      `fsync()` on a file doesn't guarantee either that the directory entry pointing to it is on disk. That takes a separate `fsync()` on a descriptor of the directory <a class="ref" href="#source-44">[44]</a>. So after a crash a new file may have the right contents and not exist: the data is on disk, but the directory knows nothing about it. How to prevent this is covered below, under writing a file safely.

      Write errors arrive late too. Since Linux 4.13, an error that happened during background writing may be reported by a later `write()`, and will certainly be reported by the next `fsync()` <a class="ref" href="#source-8">[8]</a>. A program that never calls `fsync()` may never find out.

      The truly asynchronous API is `io_uring`: the program puts requests into a submission queue, and the kernel puts results into a completion queue. Both live in memory shared with the kernel <a class="ref" href="#source-46">[46]</a>. The rule is the same as with `echo`: a completed operation doesn't mean the data is on the storage medium until you ask for that.

      ### A lesson from 2009: ext4 and zero-byte files

      In March 2009 Ubuntu users with ext4 reported that after a crash almost every file written in the previous session was zero bytes long. The story was covered by Jonathan Corbet <a class="ref" href="#source-47">[47]</a>, one of the first two editors of LWN.net, a site about kernel development, today its executive editor <a class="ref" href="#source-48">[48]</a> and the maintainer of the Linux kernel documentation <a class="ref" href="#source-49">[49]</a>.

      To understand the mechanism you need two terms. The journal is an area of the disk where the file system first writes a description of metadata changes, and only then applies them in place. After a crash it replays from the journal whatever it managed to commit <a class="ref" href="#source-50">[50]</a>. ext3 committed the journal every five seconds, and in its default mode pushed the changed data to disk before committing the metadata <a class="ref" href="#source-47">[47]</a>. Delayed allocation, in turn, means putting off the decision about where on disk to write the data for as long as possible <a class="ref" href="#source-47">[47]</a>. ext4 uses it, and that is why it can't write the data when committing the journal: no blocks have been allocated for it yet. The data waits for the flusher, which with default settings can take around a minute <a class="ref" href="#source-47">[47]</a>.

      Now the pattern for saving configuration that was popular at the time, without `fsync()`:

      1. The application writes the new contents to `config.tmp`. The data is in RAM, and no disk blocks are allocated.
      2. The application calls `rename("config.tmp", "config")`. This is a metadata change, so it goes into the journal at the next commit, a few seconds later.
      3. Before the minute is up, a crash comes. After the restart the journal says: `config` is the new file. The file's data isn't on disk, because nobody got around to writing it. What remains is a zero-length file, and the old version is already gone.

      Corbet pointed out at the time that applications that want to be sure of a write have `fsync()` and `fdatasync()` for that <a class="ref" href="#source-47">[47]</a>. Workarounds were prepared for kernel 2.6.30 all the same: forcing block allocation when a truncated file is closed and on a `rename()` over an existing file <a class="ref" href="#source-47">[47]</a>. Today this is the mount option `auto_da_alloc`, which catches both patterns: replacing a file through `rename()` and through truncation to zero <a class="ref" href="#source-51">[51]</a>.

      XFS has only half of this workaround. If the file had been truncated, then on the last `close()` XFS starts writing its data at once. A comment in the code calls this an attempt to fight the “notorious NULL files problem” and notes that it is only meant to shorten the window in which data can be lost <a class="ref" href="#source-52">[52]</a>. I found no similar workaround for `rename()` in the XFS code. So on a server with XFS the only guarantee is a write with `fsync()`.

      ### Writing a file safely

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/linux-safe-write.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/what-happens-when-you-type-ls/linux-safe-write.svg" alt="Diagram: on the left, a write through redirection, which first truncates the file to zero and leaves a window with an empty file. On the right, the safe pattern: a temporary file, write, fsync of the file, rename, fsync of the directory" loading="lazy"></a>
      <figcaption>The <code>&gt;</code> redirection leaves a window in which the file is empty. The rename pattern doesn't.</figcaption>
      </figure>

      Safely writing a file that someone may be reading looks like this:

      1. write the contents to a temporary file in the same directory,
      2. `fsync()` the temporary file, so the data is on disk,
      3. `rename()` it to the target name,
      4. `fsync()` the directory, so the new directory entry is on disk too.

      `rename()` replaces the file atomically: there is no moment at which another process fails to find the target name <a class="ref" href="#source-53">[53]</a>. Step 4 solves the problem of the file that has contents but doesn't exist <a class="ref" href="#source-44">[44]</a>. This list combines the guarantees from `rename(2)` and `fsync(2)`; neither page gives it as a ready recipe.

      In Python this is a dozen or so lines. `os.fsync()` calls the system `fsync()`, and `os.replace()` performs an atomic replacement, because POSIX requires it <a class="ref" href="#source-54">[54]</a>:

      ```python
      import os

      def write_safely(path, data: bytes):
          directory = os.path.dirname(os.path.abspath(path))
          tmp = path + ".tmp"
          with open(tmp, "wb") as f:
              f.write(data)
              f.flush()              # Python's buffer to the kernel
              os.fsync(f.fileno())   # from the kernel to disk
          os.replace(tmp, path)      # rename(): atomic replacement
          fd = os.open(directory, os.O_RDONLY)
          try:
              os.fsync(fd)           # directory entry to disk
          finally:
              os.close(fd)
      ```

      In a shell script you can build the same thing with `sync`, which, given file names, synchronises only those files <a class="ref" href="#source-55">[55]</a>:

      ```
      printf '%s\n' "$new_contents" > config.tmp
      sync config.tmp
      mv config.tmp config
      sync .
      ```

      The `sync` manual does warn that durability guarantees differ between systems <a class="ref" href="#source-55">[55]</a>.

      ### Write and read races

      POSIX is a standard that describes the interface of an operating system: the calls, the shell and the basic tools, so that programs can be moved between Unix systems at source level <a class="ref" href="#source-56">[56]</a>. On writing, POSIX promises two things. After a successful `write()` to a regular file, every later `read()` from the same places in the file must return the new data <a class="ref" href="#source-57">[57]</a>. And every single `write()` call is atomic. About concurrent writes by many threads to one file the standard says nothing more and points to concurrency control in the application <a class="ref" href="#source-57">[57]</a>. The Linux man page adds that not all file systems conform to POSIX here <a class="ref" href="#source-8">[8]</a>.

      In practice this leads to five typical situations.

      **The reader sees an empty or incomplete file.** `echo text > file` first truncates the file to zero (`O_TRUNC`) and only then writes. A process that reads in that window, such as monitoring that checks a status file, gets zero bytes. With a longer file written by many `write()` calls it gets a fragment. Atomicity applies to one call, not to “writing a file”. On top of that, `write()` may write fewer bytes than you asked for, and the program has to check the result <a class="ref" href="#source-8">[8]</a>. The solution is the safe write from the previous section: the reader sees either the old version or the new one.

      **Two processes append to one log.** Without `O_APPEND` each process remembers its own position in the file and may overwrite what the other has just added. With `O_APPEND` (that is, `>>` in the shell) moving to the end of the file and writing are one atomic step <a class="ref" href="#source-24">[24]</a>. The exception is NFS: the client has to simulate appending, and that can't be done without a race <a class="ref" href="#source-24">[24]</a>. Logs from many processes on an NFS share are better collected through one process or through syslog.

      **Two processes share one open file.** After `fork()` the parent and child share the open file description, and with it one position <a class="ref" href="#source-22">[22]</a>. Until Linux 3.14, concurrent `write()` calls through such a shared description didn't update the position atomically, and data could overlap. Fixed in 3.14 <a class="ref" href="#source-8">[8]</a>.

      **Several processes write to one pipe.** Writes smaller than `PIPE_BUF` are atomic and don't interleave with others. On Linux `PIPE_BUF` is 4096 bytes <a class="ref" href="#source-58">[58]</a>. Longer log lines from several processes in one pipe can get mixed up mid-line.

      **Check first, open later.** `access()` before `open()` is the classic TOCTOU hole (time of check to time of use): between the check and the open, someone swaps the file, for example for a link to `/etc/shadow`. The man page says to avoid it <a class="ref" href="#source-59">[59]</a>. Instead of asking whether you are allowed, open the file and handle the error.

      ### Locks in user space

      When processes need to agree on who writes, they use file locks. Linux has three families of them, and all are advisory: they work only between processes that use them themselves <a class="ref" href="#source-60">[60]</a>. A process that doesn't use locks writes as if they weren't there.

      - `flock()` locks the whole file <a class="ref" href="#source-61">[61]</a>. In scripts, through the `flock` command.
      - `fcntl()` with `F_SETLK` locks byte ranges, but with a trap: closing any descriptor to that file releases all of the process's locks. The man page's comment is short: “This is bad” <a class="ref" href="#source-60">[60]</a>.
      - OFD (open file description) locks are byte ranges without that trap, attached to the open file rather than to the process. They have been there since Linux 3.15 <a class="ref" href="#source-60">[60]</a>.

      Linux used to have mandatory locks, but they were unreliable: a `write()` overlapping a locked region could change data even after someone else had taken the lock <a class="ref" href="#source-60">[60]</a>. Fedora and RHEL 8 disabled them after 2015, and in kernel 5.15 they were removed altogether <a class="ref" href="#source-62">[62]</a>.
  - name: "Abyss"
    audience: "For anyone who wants to know what the kernel does between the syscall and the disk"
    body: |
      ### VFS

      VFS (Virtual File System) is a layer in the kernel that gives programs a single interface to the file system and lets different file systems coexist <a class="ref" href="#source-42">[42]</a>. Thanks to it, the same `openat()` and the same `read()` work on XFS, on ext4, on an NFS share and on the virtual `/proc`. The program doesn't know what is underneath. VFS works with three objects:

      - a **dentry** is an entry in a path. It lives only in RAM, never reaches the disk and exists purely for performance,
      - an **inode** is the inode in memory: the object itself, that is, a file, a directory, a FIFO,
      - a **file** is a file opened by a particular process, with a pointer to the operations (`f_op`) of the given file system <a class="ref" href="#source-42">[42]</a>.

      Opening a file means walking the path through the dentry cache and allocating a `file` structure <a class="ref" href="#source-42">[42]</a>. The descriptor the program gets is the lowest free number <a class="ref" href="#source-24">[24]</a>, hence `3` for the first file opened.

      ### The file system: ext4 and XFS

      Below VFS sits a concrete file system. Fedora Server defaults to XFS <a class="ref" href="#source-11">[11]</a>, while Fedora's desktop editions have used Btrfs since version 33 <a class="ref" href="#source-63">[63]</a>.

      By default (`data=ordered`) ext4 passes only metadata through the journal. It writes the data before committing the metadata that points to it <a class="ref" href="#source-50">[50]</a>. XFS also logs metadata changes ahead of time (write-ahead logging), so that after a crash each operation can be replayed in full or not at all <a class="ref" href="#source-64">[64]</a>. Both systems delay block allocation until the data is written to disk, because files are then less scattered <a class="ref" href="#source-35">[35]</a>. For the same reason both ran into the problem of empty files after a crash, described on level 3.

      The biggest difference in design: XFS divides the disk into allocation groups, almost independent pieces with their own free-space and inode structures. According to the `mkfs.xfs` manual, more groups give more parallelism when allocating blocks and inodes <a class="ref" href="#source-37">[37]</a>.

      The second difference shows when you resize. You can grow ext4 on the fly and shrink it when unmounted <a class="ref" href="#source-13">[13]</a>. XFS can only be grown while mounted. All you can shrink is free space in the last allocation group, since kernel 5.13, and the kernel then logs “EXPERIMENTAL online shrink feature enabled” <a class="ref" href="#source-12">[12]</a> <a class="ref" href="#source-65">[65]</a>. In practice you can't give space back from XFS without copying the data to a new, smaller file system.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">From my server: what XFS looks like</p>

      My whole system disk, home directory included, is XFS. This is `xfs_info /`, abridged:

      ```
      meta-data=/dev/nvme0n1p2  isize=512    agcount=32, agsize=15253632 blks
               =                crc=1        finobt=1, sparse=1, rmapbt=1
               =                reflink=1    bigtime=1 inobtcount=1 nrext64=1
      data     =                bsize=4096   blocks=488116224, imaxpct=5
      naming   =version 2       bsize=4096   ascii-ci=0, ftype=1, parent=1
      log      =internal log    bsize=4096   blocks=238338, version=2
      ```

      You can see 32 allocation groups, a 4 KiB block and a log inside the file system. `imaxpct=5` means at most 5% of space for inodes, the default for file systems from 1 to 50 TB <a class="ref" href="#source-37">[37]</a>. `ftype=1` is the file type stored in the directory, which `ls` gets in `d_type`.

      </aside>

      Tanenbaum describes the same floors from the theory side in the chapter on file systems (journals, virtual file systems, consistency) and in the Linux case study <a class="ref" href="#source-17">[17]</a>.

      ### Below the file system: partition, LVM, disk

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/interactive/write-path.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/what-happens-when-you-type-ls/linux-below-fs.svg" alt="Diagram of the write path below the file system. The process calls write(), the data goes to VFS and the page cache, then to XFS or ext4. On the jubilee server without LVM the request goes to the GPT partition nvme0n1p2, then to blk-mq with 32 hardware queues and to the NVMe disk. On the k3s node with LVM there is a device mapper with the dm-linear target on the way, then the partition holding the physical volume, blk-mq and the disk" loading="lazy"></a>
      <figcaption>The same path on two machines: the top row is my server without LVM, the bottom row a cluster node with LVM. Each layer recalculates the sector number and passes on the flush and FUA flags.</figcaption>
      </figure>

      The file system doesn't know where its blocks physically lie. It sends the block layer requests (`bio`) with a sector number on its own device, and the following layers recalculate that number. The block layer is the part of the kernel that collects read and write requests, queues them and hands them to the disk drivers.

      **The partition.** A disk is divided into partitions: contiguous, separate pieces described in the partition table at the start of the disk. Today that is usually GPT. Each partition shows up in the system as a separate device, for example `nvme0n1p2`, and can have its own file system. To the kernel a partition is just an offset. The function `blk_partition_remap()` carries the comment “Remap block n of partition p to block n+start(p) of the disk” and adds the start of the partition to the sector number <a class="ref" href="#source-66">[66]</a>. When you change the partition table on a running system (for example with `fdisk` or `parted` on an additional disk), the kernel has to be told. That is what `partprobe` is for <a class="ref" href="#source-67">[67]</a>.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">From my server: XFS straight on a partition</p>

      ```
      $ lsblk -o NAME,TYPE,FSTYPE,SIZE,MOUNTPOINTS   (abridged)
      nvme0n1     disk         1.8T
      |-nvme0n1p1 part vfat      1G /boot/efi
      `-nvme0n1p2 part xfs     1.8T /
      ```

      No LVM. The XFS partition starts at sector 2,099,200: a 1 MiB gap at the start of the disk and the 1 GiB EFI partition.

      </aside>

      **LVM.** On the nodes of my k3s cluster there is an additional layer. LVM joins physical volumes (PVs, usually partitions) into a group and carves logical volumes (LVs) out of it, which look like ordinary disks to the file system. LVM is a set of user-space tools, and the actual work is done by the device mapper in the kernel <a class="ref" href="#source-14">[14]</a>. A logical volume is a `/dev/dm-N` device with a table that says which range of sectors lies on which physical volume. The kernel documentation calls the simplest target, `linear`, the basic building block of volume managers <a class="ref" href="#source-68">[68]</a>. You can see the table with `dmsetup table`.

      Two LVM features change the write path:

      - A **snapshot** works by copy-on-write. On a write to the original, the device mapper first moves the old data to the snapshot's separate COW device <a class="ref" href="#source-69">[69]</a>. So every such write costs more. When the COW space runs out, the snapshot becomes useless and returns errors <a class="ref" href="#source-69">[69]</a>.
      - A **thin pool** allocates space only on write. When the pool fills up, writes get an error at once or wait in a queue, 60 seconds by default, and then get an error anyway. The manual warns that this can damage the file system and require repair <a class="ref" href="#source-70">[70]</a>. So you have to watch the pool's usage as closely as free disk space.

      **Queues to the disk.** Below the partition works blk-mq: software queues per processor or node, each with its own lock, and hardware queues from which the driver takes requests <a class="ref" href="#source-71">[71]</a>. The I/O scheduler may reorder requests before they reach the disk. The active scheduler is the one in square brackets in `/sys/block/<disk>/queue/scheduler` <a class="ref" href="#source-72">[72]</a>. Both NVMe disks in my server have 32 hardware queues each and use no scheduler (`none`). The server also has two SATA disks, which hold none of the file systems discussed here. They have one queue each and the `bfq` scheduler.

      ### fsync() through the whole stack

      You know from level 3 that `fsync()` waits until the device confirms the write. The catch is that disks have their own volatile write cache. The file `/sys/block/<disk>/queue/write_cache` shows one of two values <a class="ref" href="#source-72">[72]</a>:

      - `write back`: the disk has its write cache enabled and confirms a write once the data is in that cache, before it reaches the storage medium,
      - `write through`: the disk confirms only after writing to the medium.

      All the physical disks in my server show `write back`. You can write to this file too, but that changes only what the kernel thinks about the disk, not the disk itself. The documentation warns that switching to `write through` can be dangerous, because the kernel then stops sending cache flush commands <a class="ref" href="#source-72">[72]</a>.

      That is why the file system adds two flags to its requests <a class="ref" href="#source-73">[73]</a>:

      - `REQ_PREFLUSH`: before this request starts, flush the disk's cache, so that everything the disk has already confirmed is on the medium,
      - `REQ_FUA`: FUA is Force Unit Access, a write that bypasses the disk's volatile cache <a class="ref" href="#source-72">[72]</a>. Such a request completes only when its data is on the medium <a class="ref" href="#source-73">[73]</a>.

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/interactive/fsync.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/what-happens-when-you-type-ls/linux-fsync.svg" alt="Sequence diagram of fsync. The process calls fsync, the file system sends the dirty data as ordinary writes and then a write with the REQ_PREFLUSH and REQ_FUA flags. The block layer flushes the disk's cache and sends the write, and when the disk doesn't support FUA, it sends a separate flush afterwards. Only the confirmation from the disk ends fsync" loading="lazy"></a>
      <figcaption>fsync() ends only when the disk confirms that the data is on the storage medium and not in its cache.</figcaption>
      </figure>

      The file system doesn't have to know what is underneath it <a class="ref" href="#source-73">[73]</a>. If the disk doesn't support FUA, the block layer sends a separate flush command after the write <a class="ref" href="#source-73">[73]</a>. Whether a disk supports FUA is shown in `/sys/block/<disk>/queue/fua` <a class="ref" href="#source-72">[72]</a>. In my server the SATA disks don't (`0`) and the NVMe disks do. If a device has no write cache at all, the kernel strips both flags <a class="ref" href="#source-73">[73]</a> <a class="ref" href="#source-66">[66]</a>. Every layer that remaps requests must pass FUA down and send the flush to all the devices beneath it <a class="ref" href="#source-73">[73]</a>. For a volume spread over two disks, the flush has to reach both.

      ### Locks in the kernel: semaphores, mutexes, rwsem

      When two processes change the same structure in the kernel at the same time, the same file for instance, someone has to keep order. Without that you get a race: the result depends on who was faster. A piece of code that only one process may execute at a time is a critical region. In the chapter on synchronisation Tanenbaum goes from races and critical regions, through semaphores, to mutexes <a class="ref" href="#source-17">[17]</a>. The semaphore was invented by Dijkstra: a special integer variable with the operations P and V, that is, “take” and “release” <a class="ref" href="#source-74">[74]</a>.

      The Linux kernel has all of these primitives. All three below are sleeping locks: a process that doesn't get the lock goes to sleep and uses no processor time until the lock is free <a class="ref" href="#source-75">[75]</a>.

      - `semaphore` is a counting semaphore, like the counter of free spaces in a car park: it lets in as many processes as there are spaces and doesn't remember who drove in <a class="ref" href="#source-75">[75]</a>. The kernel documentation advises using mutexes instead in new code, along with the completion mechanism, by which one thread waits until another reports that its work is done <a class="ref" href="#source-75">[75]</a>.
      - `mutex` is like the key to a single bathroom. Only one process can be inside, and only the one who took the key can give it back <a class="ref" href="#source-76">[76]</a>. It has been in the kernel since 2006 <a class="ref" href="#source-76">[76]</a>.
      - `rw_semaphore` works like a reading room: many readers at once, or one writer, alone <a class="ref" href="#source-75">[75]</a>.

      The most important one on the path in this text is `i_rwsem`, an `rw_semaphore` in every inode. The VFS locking documentation spells out who takes it and how <a class="ref" href="#source-77">[77]</a>:

      - looking up a name in a directory (`lookup`) takes it shared,
      - creating a file or directory and deleting (`create`, `mkdir`, `unlink`) take it exclusively,
      - reading a directory (`iterate_shared`, that is, `getdents64`) takes it shared, plus the open file's `f_pos_lock` exclusively.

      In a huge directory every `getdents64` call from `ls` holds the directory's `i_rwsem` for reading, so creating and deleting files in that directory waits until it finishes. A single call is short, but with a million files and an application that keeps creating new ones, a queue builds up.

      **Example: two processes write to one file.** An ordinary write through the page cache takes the file's `i_rwsem` exclusively for the whole time the data is being copied. In the kernel's generic code this is `inode_lock()` and `inode_unlock()` around the write <a class="ref" href="#source-78">[78]</a>, and ext4 does the same <a class="ref" href="#source-79">[79]</a>. XFS takes its own lock, `XFS_IOLOCK_EXCL` <a class="ref" href="#source-52">[52]</a>, which in the XFS code is simply a write lock on the same `i_rwsem` <a class="ref" href="#source-80">[80]</a>. When process A and process B call `write()` on the same file at the same time, one waits until the other finishes:

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/interactive/lock.html" target="_blank" rel="noopener" title="Open interactive version (zoom)"><img src="/media/blog/what-happens-when-you-type-ls/linux-lock.svg" alt="Sequence diagram: process A calls write and gets the file's i_rwsem exclusively. Process B also calls write, the lock is taken, so B sleeps in the kernel. A copies its bytes into the page cache, releases the lock and write returns. B wakes up holding the lock, copies its bytes and releases the lock" loading="lazy"></a>
      <figcaption>On one file, <code>write()</code> calls from two processes run one after another, not at once. Where the data lands depends on the position in the file.</figcaption>
      </figure>

      The lock makes sure two `write()` calls don't interleave halfway. It doesn't control where the data lands. The documentation notes that `i_rwsem` doesn't protect the file position against concurrent changes, because user space is supposed to take care of that <a class="ref" href="#source-77">[77]</a>. If each process opened the file separately, each has its own position in the file <a class="ref" href="#source-24">[24]</a>. So without `O_APPEND` both may write to the same place, and the second overwrites the first. With `O_APPEND` every write lands at the end of the file <a class="ref" href="#source-24">[24]</a>. When processes share one open file, for example after `fork()`, the shared position is guarded by a separate lock, `f_pos_lock` (level 3). At the level of individual cache pages there is also the folio lock, a folio being a group of memory pages managed together <a class="ref" href="#source-77">[77]</a>.

      ### The order of permission checks

      <figure>
      <a class="fig-zoom" href="/media/blog/what-happens-when-you-type-ls/linux-permissions.svg" target="_blank" rel="noopener" title="Open full size"><img src="/media/blog/what-happens-when-you-type-ls/linux-permissions.svg" alt="Diagram: the order of checks in the kernel for openat. DAC, that is, permissions and capabilities, then the device cgroup, then the LSM modules: SELinux and BPF. To the side, outside the syscall path, polkit talking to services over D-Bus" loading="lazy"></a>
      <figcaption>SELinux is asked only once the classic permissions allow access. Polkit is outside this path.</figcaption>
      </figure>

      Every time a file is opened, the kernel checks three things. The terms first:

      - **DAC** (discretionary access control) is the classic Unix permissions: the file's owner decides who may read, write and execute <a class="ref" href="#source-81">[81]</a> <a class="ref" href="#source-82">[82]</a>.
      - **Capabilities** are the pieces into which Linux split root's powers, so that a program can be given only some of them <a class="ref" href="#source-81">[81]</a>. `CAP_DAC_OVERRIDE` skips the read, write and execute permission checks <a class="ref" href="#source-81">[81]</a>.
      - A **cgroup** (control group) is a group of processes on which the kernel can impose common limits. The device controller decides which device files the processes in the group may open and create <a class="ref" href="#source-83">[83]</a>. In cgroup v2 this is done by a small BPF program attached to the group (more about BPF under Tetragon) <a class="ref" href="#source-84">[84]</a>.
      - **LSM** (Linux Security Modules) is a framework in the kernel into which additional security checks plug in. It is used mainly by mandatory access control (MAC) systems, in which a policy decides about access and not the file's owner: SELinux, Smack, Tomoyo, AppArmor <a class="ref" href="#source-85">[85]</a>. The word “module” is misleading, because these are not loadable kernel modules. They are chosen at compile time and at boot <a class="ref" href="#source-85">[85]</a>.

      In the kernel code the function `inode_permission()` in `fs/namei.c`, after some preliminary checks (among others, whether the file system is read-only and whether the file has the immutable flag), performs these three steps in order and stops at the first refusal <a class="ref" href="#source-3">[3]</a>:

      ```c
      retval = do_inode_permission(idmap, inode, mask);   /* DAC */
      if (unlikely(retval))
          return retval;
      retval = devcgroup_inode_permission(inode, mask);   /* device cgroup */
      if (unlikely(retval))
          return retval;
      return security_inode_permission(idmap, inode, mask); /* LSM: SELinux and others */
      ```

      When the file itself is opened there is one more, separate LSM hook, `security_file_open()` <a class="ref" href="#source-86">[86]</a>. The list of active LSM modules is in `/sys/kernel/security/lsm` <a class="ref" href="#source-87">[87]</a>.

      ### SELinux

      SELinux is a label maker. Every process, file, port and socket gets a label, that is, a context of the form `user:role:type:level`, and the policy answers the question of whether a subject with a given label may perform an action on an object with another label <a class="ref" href="#source-4">[4]</a>. The decision rests mainly on the type. The type of a process is called a domain. By default the policy allows nothing unless a rule permits it. An example from the Red Hat documentation: a web server runs in the domain `httpd_t`, files in `/var/www/html` have the type `httpd_sys_content_t`, and files in `/tmp` have the type `tmp_t`, for which there is no rule for the web server <a class="ref" href="#source-4">[4]</a>. SELinux keeps a file's label in the extended attribute `security.selinux` <a class="ref" href="#source-32">[32]</a>, which is why `ls -Z` adds a read of it for every file <a class="ref" href="#source-5">[5]</a>.

      The same documentation says that SELinux rules are checked after DAC, so if DAC refuses first, there will be no SELinux denial in the log <a class="ref" href="#source-4">[4]</a>. The absence of an AVC entry, that is, an SELinux denial in the audit log (details below), may therefore mean only that the check never got as far as SELinux.

      The AVC (access vector cache) is SELinux's cache of decisions. Denials go to `/var/log/audit/audit.log` as `type=AVC` entries <a class="ref" href="#source-4">[4]</a>. You can see file labels with `ls -Z`, denials from the last 10 minutes with `ausearch -m AVC -i -ts recent` <a class="ref" href="#source-88">[88]</a>, and an explanation with `sealert -l "*"` <a class="ref" href="#source-89">[89]</a>.

      On my server `id -Z` shows `unconfined_u:unconfined_r:unconfined_t`, and a file in my home directory has the type `user_home_t` (visible in `ls -Z`). On Fedora, SELinux hardly restricts an ordinary user at all. It guards services in confined domains.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">From my homelab: a GPU plugin and SELinux</p>

      My K3s cluster (a lightweight Kubernetes distribution) runs a GPU plugin, the Intel device plugin. It tells the kubelet, the Kubernetes agent on a node, that the node has an integrated graphics card, so that Jellyfin and Immich can transcode video without privileged mode. Upstream runs the plugin in the domain `container_device_plugin_t`. On my cluster the connection to the `kubelet.sock` socket ended with `EACCES`, and there wasn't a single AVC entry in `audit.log`.

      The reason: this domain may connect to a kubelet in the domain `kubelet_t`, as in OpenShift. The kubelet in K3s runs as `container_runtime_t`. The denial was covered by a `dontaudit` rule, meaning the policy denies and deliberately doesn't log it. Red Hat describes this in its troubleshooting documentation: if you have found nothing, temporarily disable the dontaudit rules with `semodule -DB`, repeat the scenario, and then turn them back on with `semodule -B` <a class="ref" href="#source-89">[89]</a>.

      At that point I took a shortcut: the plugin got the domain `spc_t` <a class="ref" href="#source-90">[90]</a>. The name comes from “super privileged container”, the concept of a container with full access to the host described by Dan Walsh <a class="ref" href="#source-91">[91]</a>. In the `container-selinux` policy this domain is marked as `unconfined_domain_noaudit` <a class="ref" href="#source-90">[90]</a>. SELinux on the node is enabled, but it hardly restricts this container and doesn't even log. The monitoring's node-exporter ended up the same way: without `spc_t` it couldn't read `/host/proc/1/mountinfo`, and alerts about disks running out of space would have stayed silent. SELinux on the nodes still works, but two exceptions for things that “wouldn't work otherwise” have become permanent.

      **What I should fix and how to roll it out**

      At least one rule is missing: the plugin's domain must be able to connect to the socket of a kubelet in the domain `container_runtime_t`. Red Hat shows how to add such a rule as a local policy module. The simplest form is a single file in CIL syntax (Common Intermediate Language, a simple language for writing SELinux rules), with the prefix `local_` in its name so your own modules are easy to tell apart <a class="ref" href="#source-89">[89]</a>:

      ```
      ; local_k3s_device_plugin.cil
      (allow container_device_plugin_t container_runtime_t (unix_stream_socket (connectto)))
      ```

      Rolling it out on each node:

      ```
      semodule -i local_k3s_device_plugin.cil          # install, the policy reloads on the fly
      semodule -lfull | grep local_                     # local modules have priority 400
      sesearch -A --source=container_device_plugin_t --target=container_runtime_t --class=unix_stream_socket
      ```

      Rolling back is `semodule -r local_k3s_device_plugin` <a class="ref" href="#source-89">[89]</a>. Then:

      1. The module goes into Ansible and is installed on every node, new ones included. A manual `semodule -i` on one node is the same kind of exception that stays for years, just in a different place.
      2. In the plugin's manifest I change `spc_t` back to `container_device_plugin_t`.
      3. On one node, for the duration of the change, I turn on dontaudit logging (`semodule -DB`), check `ausearch -m AVC -ts recent` for the plugin's domain and turn it off again (`semodule -B`). If more denials come up, each gets its own rule. Red Hat warns that the rules suggested by `audit2allow` can be wrong, so I treat its output only as a hint <a class="ref" href="#source-92">[92]</a>.
      4. Checking that it works: the plugin's pods run in the new domain (`ps -eZ`), every node advertises the resource `gpu.intel.com/i915`, and Jellyfin still transcodes in hardware.
      5. The same for node-exporter: instead of `spc_t`, rules for reading what it really needs.

      On RHEL with support, Red Hat recommends inserting only rules from its documented problems and solutions and not writing your own <a class="ref" href="#source-89">[89]</a>. On my own cluster running Fedora I am the one responsible for the policy, so the rule has a comment in the repo saying where it came from.

      </aside>

      ### Polkit

      Polkit runs in user space and talks over the system D-Bus, the channel through which processes on the system send each other messages <a class="ref" href="#source-15">[15]</a>. The model is this: an unprivileged program (such as a file manager) asks a privileged service (such as UDisks) for an action. The service asks polkit whether this subject may, and only then acts or refuses <a class="ref" href="#source-93">[93]</a>. Actions are defined in XML files in `/usr/share/polkit-1/actions`, and rules are written in JavaScript in `/etc/polkit-1/rules.d` <a class="ref" href="#source-15">[15]</a>.

      An example: mounting a USB stick is the action `org.freedesktop.udisks2.filesystem-mount`. For an active local session it is allowed without a password; in other situations it requires administrator authentication <a class="ref" href="#source-94">[94]</a>. To inspect it: `pkaction --action-id org.freedesktop.udisks2.filesystem-mount --verbose` <a class="ref" href="#source-95">[95]</a>.

      That is why polkit doesn't appear in `strace ls`. On `openat()` the kernel decides by itself. Polkit comes into play when you ask a daemon, a system service running in the background: systemd, NetworkManager, UDisks.

      **A file opened by you and by a daemon.** The difference is whom the kernel sees. When you type `ls`, the file is opened by the `ls` process, and the kernel checks its credentials: your UID and your SELinux domain. When you click “Mount” in a file manager, the manager doesn't open the device itself. It sends a request over D-Bus to UDisks, and the device is opened and mounted by the `udisksd` daemon. The kernel sees only the daemon. It knows nothing about you.

      A daemon usually runs as root, and a process with root privileges bypasses file permission checks (DAC) <a class="ref" href="#source-81">[81]</a>. So the kernel will let it through to a file you have no access to. The only thing still restricting it is its own SELinux domain. That is why the daemon itself has to decide whether to serve your request. The polkit documentation calls the daemon the mechanism and the process that asks the subject, and says the mechanism usually treats the subject as untrusted <a class="ref" href="#source-15">[15]</a>. It hands the decision to polkit. Polkit receives information about the process that asks: the PID, the user name, the session and whether the session is local and active <a class="ref" href="#source-15">[15]</a>. An action can have separate settings for any client (`allow_any`), for an inactive session on a local console (`allow_inactive`) and for an active one (`allow_active`). The value is “yes”, “no” or a request for the user's or an administrator's password <a class="ref" href="#source-15">[15]</a>. The `polkitd` daemon itself runs as the unprivileged system user `polkitd` <a class="ref" href="#source-15">[15]</a>.

      Two other arrangements are more common on a server than UDisks: a user service and a container.

      **A user service in systemd.** Besides the systemd with PID 1, which starts system services (as root when `User=` isn't set <a class="ref" href="#source-96">[96]</a>), every user can have their own instance of the manager, `systemd --user`. The system manager starts it as the unit `user@UID.service` <a class="ref" href="#source-97">[97]</a>. Services from this instance run with your UID, because an ordinary user's manager can't switch to someone else's identity <a class="ref" href="#source-96">[96]</a>. To the kernel such a service is simply you: the same file permissions and the same SELinux domain. Polkit isn't needed here, because the service has no more privileges than the person asking it. For a user service to run without anyone logged in, for example right after a server restart, you have to enable lingering with `loginctl enable-linger`. The user's manager then starts with the system and stays after logout <a class="ref" href="#source-98">[98]</a>.

      **A container in Podman.** Podman has no daemon: you start a container with an ordinary command, and most commands run with an ordinary user's permissions <a class="ref" href="#source-99">[99]</a>. Without root, Podman uses a user namespace, which shifts UID and GID numbers: the container gets a block of identifiers assigned to you in the files `/etc/subuid` and `/etc/subgid` <a class="ref" href="#source-100">[100]</a>. Root in the container is really your user on the host <a class="ref" href="#source-100">[100]</a>. So the kernel checks file permissions for your UID, not for root.

      Then the label maker comes in. A process in a container gets the domain `container_t` and a pair of MCS categories, an addition to the label that differs for every container (measured in the box below). So the container can't read a file from your home directory even though the UID matches: the file has the label `user_home_t`, and the policy doesn't allow the container's domain to do that. The Podman manual warns that without the right label the security system may prevent processes in the container from using mounted files. The solution is the `:Z` suffix when mounting: Podman then gives the files a private label, and only that one container can use them. The `:z` suffix gives a label shared by many containers <a class="ref" href="#source-101">[101]</a>.

      The socket model returns when you enable `podman system service`. This is a service with a Docker-compatible API, for tools that expect one. It has a system version and a user version, `podman.socket` in `systemd --user` <a class="ref" href="#source-102">[102]</a>. The user version gives whoever writes to the socket only your privileges. For comparison, Docker in its default configuration has a daemon running as root, and its documentation warns that membership of the `docker` group grants root-level privileges <a class="ref" href="#source-103">[103]</a>.

      | | `ls` in a terminal | “Mount” (UDisks) | a `systemd --user` service | a rootless Podman container |
      |---|---|---|---|---|
      | who calls the kernel | the `ls` process, a child of bash | the `udisksd` daemon | the service process, started by your manager | the process in the container, started by your `podman` |
      | whose UID DAC checks | yours | root's | yours | yours (root in the container is you on the host) |
      | SELinux domain (on my server) | `unconfined_t` | `devicekit_disk_t` | `unconfined_t` | `container_t` with MCS categories, e.g. `s0:c600,c788` |
      | who decides whether you may ask | the kernel, from the file's permissions and labels | polkit, from the action and the kind of session | nobody has to, the service has your permissions | the kernel: your permissions and the container's label |
      | what you see on refusal | `EACCES` in `strace`, possibly an AVC entry | an error returned by the daemon or a password prompt | the same as with `ls` | `Permission denied` in the container, e.g. when mounting without `:Z` |

      There is a practical lesson here for anyone writing their own service that runs as root and takes requests from users. The kernel won't check for you who is asking, because it checks only your service. The service has to ask polkit or verify the client itself. If it doesn't, anyone who can connect to it gets its privileges. The service's SELinux domain then limits the damage but doesn't prevent it.

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">From my server: who is who</p>

      On my server `ps -eo user,label,comm` shows that `udisksd`, `NetworkManager` and `systemd-logind` run as root, each in its own SELinux domain (`devicekit_disk_t`, `NetworkManager_t`, `systemd_logind_t`). `polkitd` runs as the user `polkitd` in the domain `policykit_t`. My terminal session is `unconfined_t`. The `udisks2` unit doesn't set `User=`, so systemd starts it as root. Next to the system systemd (domain `init_t`) runs my own `systemd --user` instance, with my UID and in the domain `unconfined_t`. I have lingering turned off. There is no Docker on this server, only Podman.

      </aside>

      <aside class="ramka ramka-homelab">
      <p class="ramka-tytul">From my server: rootless Podman</p>

      On my machine `podman info` shows rootless mode and SELinux enabled. I started a container with a Fedora image:

      ```
      $ podman run --rm fedora:45 sh -c 'id; cat /proc/self/attr/current; cat /proc/self/uid_map'
      uid=0(root) gid=0(root) groups=0(root)
      system_u:system_r:container_t:s0:c705,c756
               0       1000          1
               1     524288      65536
      ```

      In the container I am root, but the UID map says that root in the container is UID 1000, my user on the host. The other 65,536 identifiers come from my range in `/etc/subuid`. Two containers started side by side got different categories: `container_t:s0:c600,c788` and `container_t:s0:c59,c370`. The `conmon` process watching over them ran as me, in the domain `container_runtime_t`.

      Then I mounted a directory from my home. Without `:Z` it ended with `Permission denied` when reading the file, even though I was root in the container and the file belonged to me. With `:Z` the file could be read. In the container it belonged to root, on the host still to UID 1000, and its label on the host changed from `user_home_t` to `container_file_t:s0:c362,c710`. That change stays on disk, so I don't mount directories used by other programs this way.

      </aside>

      There is one place where polkit touches an ordinary terminal: `pkexec`, which runs a program as another user after authorisation <a class="ref" href="#source-104">[104]</a>. The `pkexec` file has the SUID bit: the kernel runs it with the privileges of the file's owner, that is, root, regardless of who called it <a class="ref" href="#source-23">[23]</a>.

      <aside class="ramka ramka-ciekawostka">
      <p class="ramka-tytul">Did you know: PwnKit</p>

      In January 2022 Qualys described the PwnKit vulnerability (CVE-2021-4034) in `pkexec`. `pkexec` had been vulnerable since it was created in May 2009. Any local user could gain full root, on Fedora too, and it worked even when the polkit daemon wasn't running <a class="ref" href="#source-105">[105]</a>. The cause was calling the program with an empty argument list (`argc == 0`) and a read outside the `argv` array. The temporary mitigation from the report is to remove the SUID bit: `chmod 0755 /usr/bin/pkexec` <a class="ref" href="#source-105">[105]</a>.

      </aside>

      ### Tetragon

      Tetragon is real-time observability and enforcement based on eBPF, with filtering directly in the kernel <a class="ref" href="#source-16">[16]</a>. eBPF means small programs that the kernel accepts into itself, checking before loading that they can't harm the running system <a class="ref" href="#source-106">[106]</a>. Tetragon's rules are described by a `TracingPolicy` resource and attached at hook points <a class="ref" href="#source-107">[107]</a>:

      - a kprobe lets you attach to any kernel function but depends on the kernel version,
      - a tracepoint is a point built permanently into the kernel, stable between versions,
      - a uprobe works the same way, only in user-space programs,
      - an LSM hook is the same place where SELinux makes its decisions.

      Tetragon runs in Kubernetes, but also as an ordinary systemd service <a class="ref" href="#source-108">[108]</a>.

      An example file monitoring policy from the Tetragon repository attaches a kprobe to the function `security_file_permission` <a class="ref" href="#source-109">[109]</a>, the place from which the kernel calls the LSM hooks, SELinux's among them. The difference: SELinux has a static policy on file labels, while Tetragon has a dynamic program that filters by paths, processes and pods, without labels.

      Tetragon can also react: the `Sigkill` action kills the process synchronously <a class="ref" href="#source-110">[110]</a>. The documentation does warn that a `SIGKILL` sent during a `write()` doesn't guarantee that the data won't reach the file <a class="ref" href="#source-111">[111]</a>. To stop the operation from happening, you have to combine it with the `Override` action, which returns an error from the call. And `Override` on ordinary kernel functions works only on a kernel with `CONFIG_BPF_KPROBE_OVERRIDE`. The exception is the `security_*` hooks: since kernel 5.7 they can be overridden by another mechanism (`fmod_ret`) <a class="ref" href="#source-110">[110]</a>. So “Tetragon will block writes to /etc” also requires checking the kernel configuration.

      To play with this without Tetragon, bpftrace is enough. This one-liner shows every `openat` on the system with the process and file name <a class="ref" href="#source-112">[112]</a>:

      ```
      bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf("%s %s\n", comm, str(args.filename)); }'
      ```

      ### Cheat sheet

      | You want to see | Command |
      |---|---|
      | whether it is a builtin, an alias or a program | `type echo ls` |
      | all the syscalls and their count | `strace ls`, `strace -c ls` |
      | redirection in the shell | `strace -f -e trace=openat,fcntl,dup2,close,write bash -c 'echo t > f'` |
      | how much data is waiting to be written | `grep -E 'Dirty\|Writeback' /proc/meminfo` |
      | the disk layout from partition to file system | `lsblk -o NAME,TYPE,FSTYPE,SIZE,MOUNTPOINTS` |
      | the structure of XFS (groups, log, `ftype`) | `xfs_info /` |
      | free inodes | `df -i` |
      | LVM volumes and their mapping | `lvs -o +devices`, `dmsetup table` |
      | queues, scheduler, the disk's write cache | `cat /sys/block/nvme0n1/queue/{scheduler,write_cache,fua}` |
      | active LSM modules | `cat /sys/kernel/security/lsm` |
      | SELinux mode and contexts | `getenforce`, `ls -Z`, `ps -Z $$` |
      | SELinux denials | `ausearch -m AVC -i -ts recent` |
      | polkit actions | `pkaction --action-id ... --verbose` |
      | as whom and in which domain services run | `ps -eo user,label,comm` |
      | user services and lingering | `systemctl --user list-units`, `loginctl show-user $USER -p Linger` |
      | whether Podman runs rootless | `podman info --format '{{.Host.Security.Rootless}}'` |
      | the UID map of a rootless container | `podman unshare cat /proc/self/uid_map` |
      | labels of processes in containers | `ps -eZ \| grep container_t` |
      | every openat on the system | the bpftrace one-liner above |
footer: |
  <p style="font-size:0.85em;color:#8d837c">How this text was made: it is based on my work with Linux and measurements on my server. Claude, an AI, helped me with research, measurements, checking sources, editing and graphics, and translated the text from the <a href="/blog/co-sie-dzieje-gdy-wpiszesz-ls/">Polish original</a>. The illustration at the top was generated locally by the Z-Image-Turbo model. The examples and conclusions are mine. The measurements come from my server, and the other claims have sources in the list below.</p>

  ## Sources

  1. <span id="source-1"></span>Linux man-pages, [intro(2)](https://man7.org/linux/man-pages/man2/intro.2.html): “A system call is an entry point into the Linux kernel”.
  2. <span id="source-2"></span>Linux man-pages, [syscalls(2)](https://man7.org/linux/man-pages/man2/syscalls.2.html): “The system call is the fundamental interface between an application and the Linux kernel”.
  3. <span id="source-3"></span>Linux kernel source, [fs/namei.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/namei.c), function `inode_permission()`.
  4. <span id="source-4"></span>Red Hat, [RHEL 9, Using SELinux, ch. 1: Getting started with SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/getting-started-with-selinux_using-selinux).
  5. <span id="source-5"></span>SELinux, [selinux(8)](https://man7.org/linux/man-pages/man8/selinux.8.html): enforcing/permissive/disabled modes, contexts in extended attributes, a mislabelled file system, `/.autorelabel`.
  6. <span id="source-6"></span>SELinux, [restorecon(8)](https://man7.org/linux/man-pages/man8/restorecon.8.html).
  7. <span id="source-7"></span>Linux man-pages, [nfs(5)](https://man7.org/linux/man-pages/man5/nfs.5.html): the `rdirplus` option.
  8. <span id="source-8"></span>Linux man-pages, [write(2)](https://man7.org/linux/man-pages/man2/write.2.html).
  9. <span id="source-9"></span>Linux man-pages, [close(2)](https://man7.org/linux/man-pages/man2/close.2.html).
  10. <span id="source-10"></span>Linux kernel source, [mm/page-writeback.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/mm/page-writeback.c): defaults of 5 s, 30 s, 10% and 20%.
  11. <span id="source-11"></span>Fedora Wiki, [QA:Testcase Server filesystem default](https://fedoraproject.org/wiki/QA:Testcase_Server_filesystem_default): “At present, the default is XFS”.
  12. <span id="source-12"></span>xfsprogs, [xfs_growfs(8)](https://man7.org/linux/man-pages/man8/xfs_growfs.8.html): shrinking only the last allocation group.
  13. <span id="source-13"></span>e2fsprogs, [resize2fs(8)](https://man7.org/linux/man-pages/man8/resize2fs.8.html).
  14. <span id="source-14"></span>LVM2, [lvm(8)](https://man7.org/linux/man-pages/man8/lvm.8.html).
  15. <span id="source-15"></span>polkit, [polkit(8)](https://polkit.pages.freedesktop.org/polkit/polkit.8.html).
  16. <span id="source-16"></span>Tetragon, [Overview](https://tetragon.io/docs/overview/).
  17. <span id="source-17"></span>Andrew S. Tanenbaum, Herbert Bos, *Modern Operating Systems*, 5th ed., Pearson 2023 (I used the Polish edition, [Helion 2024](https://helion.pl/ksiazki/sysop5.htm)): sections 2.4.1 on races, 2.4.2 on critical regions, 2.4.5 on semaphores, 2.4.6 on mutexes, chapter 4 on file systems, 10.6 on the Linux file system.
  18. <span id="source-18"></span>Linux man-pages, [pty(7)](https://man7.org/linux/man-pages/man7/pty.7.html).
  19. <span id="source-19"></span>Linux man-pages, [termios(3)](https://man7.org/linux/man-pages/man3/termios.3.html): canonical mode, `ISIG`, `VINTR`.
  20. <span id="source-20"></span>Bash, [bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html): sections ALIASES, Pipelines, EXPANSION, READLINE and SHELL BUILTIN COMMANDS.
  21. <span id="source-21"></span>Bash, [Bash Reference Manual: Command Search and Execution](https://www.gnu.org/software/bash/manual/html_node/Command-Search-and-Execution.html).
  22. <span id="source-22"></span>Linux man-pages, [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html).
  23. <span id="source-23"></span>Linux man-pages, [execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html): descriptor inheritance, E2BIG and the argument limit.
  24. <span id="source-24"></span>Linux man-pages, [open(2)](https://man7.org/linux/man-pages/man2/open.2.html): `O_SYNC`, `O_DSYNC`, `O_DIRECT`, `O_APPEND`.
  25. <span id="source-25"></span>Bash, [Bash Reference Manual: Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html).
  26. <span id="source-26"></span>Linux man-pages, [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html).
  27. <span id="source-27"></span>GNU coreutils, [src/ls.c](https://github.com/coreutils/coreutils/blob/master/src/ls.c) (GitHub mirror): `opendir`/`readdir`, the `statx` mask in `calc_req_mask()`, the `check_stat` condition in `gobble_file()` (`-F` and colours), the narrow case in `print_dir`.
  28. <span id="source-28"></span>Linux man-pages, [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html).
  29. <span id="source-29"></span>Linux man-pages, [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html).
  30. <span id="source-30"></span>Linux man-pages, [statx(2)](https://man7.org/linux/man-pages/man2/statx.2.html).
  31. <span id="source-31"></span>Jonathan Corbet, [“statx() v3”](https://lwn.net/Articles/707602/), LWN, 30.11.2016.
  32. <span id="source-32"></span>Linux man-pages, [xattr(7)](https://man7.org/linux/man-pages/man7/xattr.7.html).
  33. <span id="source-33"></span>Linux man-pages, [inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html).
  34. <span id="source-34"></span>Kernel documentation, [ext4: Directory Entries](https://docs.kernel.org/filesystems/ext4/directory.html): htree.
  35. <span id="source-35"></span>XFS, [XFS Algorithms & Data Structures, 3rd Edition](https://mirrors.edge.kernel.org/pub/linux/utils/fs/xfs/docs/xfs_filesystem_structure.pdf) (kernel.org): ch. 20 (directory formats), 13.4 (inodes in chunks of 64), introduction (delayed allocation, allocation groups).
  36. <span id="source-36"></span>GNU coreutils, [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html).
  37. <span id="source-37"></span>xfsprogs, [mkfs.xfs(8)](https://man7.org/linux/man-pages/man8/mkfs.xfs.8.html): `agcount`, `ftype`, `maxpct`.
  38. <span id="source-38"></span>GNU coreutils, [GNU Coreutils manual: What information is listed](https://www.gnu.org/software/coreutils/manual/html_node/What-information-is-listed.html): the `.`, `+` and `?` markers after the permissions.
  39. <span id="source-39"></span>e2fsprogs, [mke2fs(8)](https://man7.org/linux/man-pages/man8/mke2fs.8.html): the `-i` option.
  40. <span id="source-40"></span>GNU findutils, [find(1)](https://man7.org/linux/man-pages/man1/find.1.html): `-maxdepth`, `-exec {} +`.
  41. <span id="source-41"></span>strace, [strace(1)](https://man7.org/linux/man-pages/man1/strace.1.html).
  42. <span id="source-42"></span>Kernel documentation, [Overview of the Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html).
  43. <span id="source-43"></span>Kernel documentation, [Documentation for /proc/sys/vm/](https://docs.kernel.org/admin-guide/sysctl/vm.html).
  44. <span id="source-44"></span>Linux man-pages, [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html).
  45. <span id="source-45"></span>Linux man-pages, [sync_file_range(2)](https://man7.org/linux/man-pages/man2/sync_file_range.2.html).
  46. <span id="source-46"></span>Linux man-pages, [io_uring(7)](https://man7.org/linux/man-pages/man7/io_uring.7.html).
  47. <span id="source-47"></span>Jonathan Corbet, [“ext4 and data loss”](https://lwn.net/Articles/322823/), LWN, 11.03.2009.
  48. <span id="source-48"></span>LWN.net, [The LWN.net FAQ](https://lwn.net/op/FAQ.lwn): Jonathan Corbet as one of the original editors and Executive Editor.
  49. <span id="source-49"></span>Linux kernel source, [MAINTAINERS](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/MAINTAINERS): the DOCUMENTATION entry.
  50. <span id="source-50"></span>Kernel documentation, [ext4: Journal (jbd2)](https://docs.kernel.org/filesystems/ext4/journal.html).
  51. <span id="source-51"></span>Kernel documentation, [ext4 (admin guide)](https://docs.kernel.org/admin-guide/ext4.html): `auto_da_alloc`.
  52. <span id="source-52"></span>Linux kernel source, [fs/xfs/xfs_file.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/xfs/xfs_file.c), function `xfs_file_release()`.
  53. <span id="source-53"></span>Linux man-pages, [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html).
  54. <span id="source-54"></span>Python, [os: os.fsync, os.replace](https://docs.python.org/3/library/os.html).
  55. <span id="source-55"></span>GNU coreutils, [sync(1)](https://man7.org/linux/man-pages/man1/sync.1.html).
  56. <span id="source-56"></span>The Open Group, [POSIX.1-2024 (Base Specifications Issue 8), Introduction, 1.1 Scope](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap01.html).
  57. <span id="source-57"></span>The Open Group, [POSIX.1-2024, write()](https://pubs.opengroup.org/onlinepubs/9799919799/functions/write.html).
  58. <span id="source-58"></span>Linux man-pages, [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html).
  59. <span id="source-59"></span>Linux man-pages, [access(2)](https://man7.org/linux/man-pages/man2/access.2.html).
  60. <span id="source-60"></span>Linux man-pages, [fcntl_locking(2)](https://man7.org/linux/man-pages/man2/fcntl_locking.2.html).
  61. <span id="source-61"></span>Linux man-pages, [flock(2)](https://man7.org/linux/man-pages/man2/flock.2.html).
  62. <span id="source-62"></span>Jeff Layton, [“fs: remove mandatory file locking support”](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=f7e33bdbd6d1bdf9c3df8bba5abcf3399f957ac3), Linux kernel commit, 19.08.2021.
  63. <span id="source-63"></span>Fedora Wiki, [Changes/BtrfsByDefault](https://fedoraproject.org/wiki/Changes/BtrfsByDefault): Fedora 33.
  64. <span id="source-64"></span>Kernel documentation, [XFS Logging Design](https://docs.kernel.org/filesystems/xfs/xfs-delayed-logging-design.html).
  65. <span id="source-65"></span>Linux kernel source, commit [fb2fc172 “xfs: support shrinking unused space in the last AG”](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=fb2fc172018599a6564aab4ac0dce79bf94bd6bc) (Linux 5.13), the call `xfs_warn_experimental(mp, XFS_EXPERIMENTAL_SHRINK)` in fs/xfs/xfs_fsops.c and the message text in fs/xfs/xfs_message.c.
  66. <span id="source-66"></span>Linux kernel source, [block/blk-core.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/block/blk-core.c): `blk_partition_remap()` and the handling of `REQ_PREFLUSH`/`REQ_FUA` without a write cache.
  67. <span id="source-67"></span>GNU parted, [partprobe(8)](https://man7.org/linux/man-pages/man8/partprobe.8.html).
  68. <span id="source-68"></span>Kernel documentation, [dm-linear](https://docs.kernel.org/admin-guide/device-mapper/linear.html).
  69. <span id="source-69"></span>Kernel documentation, [Device-mapper snapshot support](https://docs.kernel.org/admin-guide/device-mapper/snapshot.html).
  70. <span id="source-70"></span>LVM2, [lvmthin(7)](https://man7.org/linux/man-pages/man7/lvmthin.7.html): “Thin Pool Data Exhaustion”.
  71. <span id="source-71"></span>Kernel documentation, [Multi-Queue Block IO Queueing Mechanism (blk-mq)](https://docs.kernel.org/block/blk-mq.html).
  72. <span id="source-72"></span>Kernel documentation, [ABI stable symbols, sysfs-block](https://docs.kernel.org/admin-guide/abi-stable.html): `write_cache`, `fua`, `scheduler`.
  73. <span id="source-73"></span>Kernel documentation, [Explicit volatile write back cache control](https://docs.kernel.org/block/writeback_cache_control.html).
  74. <span id="source-74"></span>Edsger W. Dijkstra, [“Cooperating sequential processes” (EWD 123)](https://www.cs.utexas.edu/~EWD/transcriptions/EWD01xx/EWD123.html), transcription in the E. W. Dijkstra Archive, University of Texas at Austin.
  75. <span id="source-75"></span>Kernel documentation, [Lock types and their rules](https://docs.kernel.org/locking/locktypes.html).
  76. <span id="source-76"></span>Kernel documentation, [Generic Mutex Subsystem](https://docs.kernel.org/locking/mutex-design.html).
  77. <span id="source-77"></span>Kernel documentation, [Locking (VFS)](https://docs.kernel.org/filesystems/locking.html): `i_rwsem`, `iterate_shared`, `f_pos_lock`, the folio lock.
  78. <span id="source-78"></span>Linux kernel source, [mm/filemap.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/mm/filemap.c), function `generic_file_write_iter()`.
  79. <span id="source-79"></span>Linux kernel source, [fs/ext4/file.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/ext4/file.c), function `ext4_buffered_write_iter()`.
  80. <span id="source-80"></span>Linux kernel source, [fs/xfs/xfs_inode.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/xfs/xfs_inode.c), function `xfs_ilock()`.
  81. <span id="source-81"></span>Linux man-pages, [capabilities(7)](https://man7.org/linux/man-pages/man7/capabilities.7.html).
  82. <span id="source-82"></span>Linux man-pages, [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html).
  83. <span id="source-83"></span>Kernel documentation, [Device Whitelist Controller (cgroup v1)](https://docs.kernel.org/admin-guide/cgroup-v1/devices.html).
  84. <span id="source-84"></span>Kernel documentation, [Control Group v2, Device controller](https://docs.kernel.org/admin-guide/cgroup-v2.html).
  85. <span id="source-85"></span>Kernel documentation, [Linux Security Module Usage](https://docs.kernel.org/admin-guide/LSM/index.html).
  86. <span id="source-86"></span>Linux kernel source, [fs/open.c](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/plain/fs/open.c): `security_file_open()`.
  87. <span id="source-87"></span>Kernel documentation, [Linux Security Module Development](https://docs.kernel.org/security/lsm.html).
  88. <span id="source-88"></span>audit, [ausearch(8)](https://man7.org/linux/man-pages/man8/ausearch.8.html): “Recent is 10 minutes ago”.
  89. <span id="source-89"></span>Red Hat, [RHEL 9, Using SELinux: Troubleshooting problems related to SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/troubleshooting-problems-related-to-selinux_using-selinux).
  90. <span id="source-90"></span>containers/container-selinux, [container.te](https://github.com/containers/container-selinux/blob/main/container.te): `unconfined_domain_noaudit(spc_t)`.
  91. <span id="source-91"></span>Dan Walsh, [“Introducing a Super Privileged Container Concept”](https://developers.redhat.com/blog/2014/11/06/introducing-a-super-privileged-container-concept), Red Hat Developer, 6.11.2014.
  92. <span id="source-92"></span>Red Hat, [RHEL 9, Using SELinux: Writing a custom SELinux policy](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/writing-a-custom-selinux-policy_using-selinux): the warning about rules from `audit2allow`.
  93. <span id="source-93"></span>polkit, [Writing polkit applications](https://polkit.pages.freedesktop.org/polkit/polkit-apps.html).
  94. <span id="source-94"></span>UDisks, [polkit actions](https://storaged.org/doc/udisks2-api/latest/udisks-polkit-actions.html).
  95. <span id="source-95"></span>polkit, [pkaction(1)](https://polkit.pages.freedesktop.org/polkit/pkaction.1.html).
  96. <span id="source-96"></span>systemd, [systemd.exec(5)](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html).
  97. <span id="source-97"></span>systemd, [user@.service(5)](https://www.freedesktop.org/software/systemd/man/latest/user@.service.html).
  98. <span id="source-98"></span>systemd, [loginctl(1)](https://www.freedesktop.org/software/systemd/man/latest/loginctl.html).
  99. <span id="source-99"></span>Podman, [podman(1)](https://docs.podman.io/en/latest/markdown/podman.1.html).
  100. <span id="source-100"></span>Podman, [Basic setup and use of Podman in a rootless environment](https://github.com/podman-container-tools/podman/blob/main/docs/tutorials/rootless_tutorial.md).
  101. <span id="source-101"></span>Podman, [podman-run(1)](https://docs.podman.io/en/latest/markdown/podman-run.1.html).
  102. <span id="source-102"></span>Podman, [podman-system-service(1)](https://docs.podman.io/en/latest/markdown/podman-system-service.1.html).
  103. <span id="source-103"></span>Docker, [Linux post-installation steps for Docker Engine](https://docs.docker.com/engine/install/linux-postinstall/).
  104. <span id="source-104"></span>polkit, [pkexec(1)](https://polkit.pages.freedesktop.org/polkit/pkexec.1.html).
  105. <span id="source-105"></span>Qualys, [“pwnkit: Local Privilege Escalation in polkit’s pkexec (CVE-2021-4034)”](https://www.qualys.com/2022/01/25/cve-2021-4034/pwnkit.txt), 25.01.2022.
  106. <span id="source-106"></span>Linux man-pages, [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html).
  107. <span id="source-107"></span>Tetragon, [Hook points](https://tetragon.io/docs/concepts/tracing-policy/hooks/).
  108. <span id="source-108"></span>Tetragon, [Package deployment](https://tetragon.io/docs/installation/package/).
  109. <span id="source-109"></span>Tetragon, [example policy file_monitoring.yaml](https://github.com/cilium/tetragon/blob/main/examples/quickstart/file_monitoring.yaml).
  110. <span id="source-110"></span>Tetragon, [Selectors: the Sigkill and Override actions](https://tetragon.io/docs/concepts/tracing-policy/selectors/).
  111. <span id="source-111"></span>Tetragon, [Enforcement](https://tetragon.io/docs/concepts/enforcement/).
  112. <span id="source-112"></span>bpftrace, [One-Liner Tutorial](https://github.com/bpftrace/bpftrace/blob/master/docs/tutorial_one_liners.md).
---
