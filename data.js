// Eclipse 2.0 Big Picture Interactive Pilot — Ground-Truth Data Model
// Grounded in Platform/systems/data/*.json, frontend_settings.json (65 keys + 14 NOT_ROWS),
// settings_screen.json (6 sections, 20 sub-pages), COPY-AUDIT.md, and COMPLETE-INVENTORY.md.
// Terminology rule: strictly "Core" / "Emulator Core" (never the banned word).

window.PilotData = (() => {
  const PLANETS = [
    { light: "#F4F1EC", mid: "#C9CCD8", shade: "#5E6272", name: "MoonRT" },    // 0 NES
    { light: "#FFEBB5", mid: "#E8B34B", shade: "#7A5416", name: "VenusRT" },   // 1 SNES
    { light: "#FFC2A8", mid: "#D4553F", shade: "#6B1E16", name: "MarsRT" },    // 2 N64
    { light: "#D6E6FF", mid: "#7FA6D9", shade: "#2C4670", name: "MercuryRT" }, // 3 GB/GBC
    { light: "#C8F0DA", mid: "#4FA87A", shade: "#1C4A36", name: "Endou" },     // 4 SMS/SG-1000
    { light: "#D9F5C4", mid: "#6FAE5A", shade: "#274A1E", name: "Nephrite" },  // 5 Genesis/MCD/32X
    { light: "#FFFFFF", mid: "#BFE3F5", shade: "#4A7890", name: "Diamond" },   // 6 PS1
    { light: "#CFE0FF", mid: "#3F6FE0", shade: "#162C6B", name: "Sapphire" }   // 7 PS2
  ];

  // All 14 active systems from Platform/systems/data/*.json (truthful cores, firmware, rumble & controller schemas)
  const SYSTEMS = [
    {
      id: "snes",
      name: "Super Nintendo",
      short: "SNES",
      maker: "Nintendo",
      releaseYear: 1990,
      planet: 1,
      defaultCore: "VenusRT",
      nativeCore: "VenusRT",
      libretroCore: "snes9x",
      gameCount: 214,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: false,
      controllerLayout: "snes",
      cheatsCodecs: ["snes.par", "snes.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Saves stored in cartridge battery (.srm); no memory card needed.",
      cores: [
        {
          id: "venusrt", name: "VenusRT", kind: "EmuSen Native Core", version: "1.4.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "e84f29a1c3b7...8204d9e1", indexCrc32: "0x41B90E12", authors: "EmuSen Core Team", buildDate: "2026-11-24",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_venusrt.so",
          desc: "Cycle-accurate Super Nintendo native core pairing exact PPU/APU timing with instant rewind.",
          options: [
            { key: "venus_dsp_hle", label: "NEC DSP HLE Fallback", kind: "switch", default: "true", hint: "Use built-in DSP math replacement when optional DSP ROMs are absent." },
            { key: "venus_overscan_blend", label: "Hi-Res Pseudo Transparency", kind: "switch", default: "true", hint: "Blend 512px pseudo-hires dithering cleanly like composite video." }
          ]
        },
        {
          id: "snes9x", name: "snes9x", kind: "Libretro Core", version: "1.63",
          license: "Non-commercial", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: true, approved: true, hasRollback: true,
          sha256: "7a1149f0b8c2...19c4d702", indexCrc32: "0x8C23140A", authors: "Snes9x Team", buildDate: "2026-11-18",
          binaryPath: "~/.local/share/emusen/cores/libretro/snes9x_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · write saves only (no network/spawn)",
          desc: "Hosted Libretro SNES core running inside EmuSen's Landlock sandbox.",
          options: [
            { key: "snes9x_overclock", label: "SuperFX Overclock", kind: "choice", choices: ["100%", "150%", "200%"], default: "100%", hint: "Boost SuperFX chip clock for smoother Star Fox framerates." }
          ]
        }
      ],
      firmware: [
        { file: "spc700.rom", status: "Open replacement", sizeLabel: "64 B", required: false, md5: "d41d8cd98f00b204e9800998ecf8427e", note: "Optional Sony SPC700 IPL ROM; VenusRT includes a verified open replacement (zero accuracy loss)." },
        { file: "dsp1.rom", status: "Optional", sizeLabel: "8 KiB", required: false, md5: "5f4b7e21d9e44b19a21f30c2a8c32110", note: "Optional NEC uPD77C25 math coprocessor dump for Pilotwings / Mario Kart." }
      ]
    },
    {
      id: "psx",
      name: "PlayStation",
      short: "PS1",
      maker: "Sony",
      releaseYear: 1994,
      planet: 6,
      defaultCore: "Diamond",
      nativeCore: "Diamond",
      libretroCore: "mednafen_psx_hw",
      gameCount: 186,
      maxPlayers: 2,
      isTv: true,
      rumble: true,
      startsEmpty: true,
      controllerLayout: "psx-ds",
      cheatsCodecs: ["psx.gs", "psx.xp"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: "psx.card",
      saveMediaLabel: "Memory Card (15 Blocks)",
      saveNote: "15-block (128 KiB) PlayStation memory cards in Port A / Port B.",
      cores: [
        {
          id: "diamond", name: "Diamond", kind: "EmuSen Native Core", version: "1.2.1 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "9b40c18e2a11...73d01fe4", indexCrc32: "0x72A1940C", authors: "EmuSen Core Team", buildDate: "2026-11-23",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_diamond.so",
          desc: "EmuSen PlayStation native core with open kernel/shell replacement, PGXP stability, and multi-disc hot swap.",
          options: [
            { key: "diamond_pgxp", label: "PGXP Vertex Precision", kind: "switch", default: "true", hint: "Reduce PlayStation polygon wobble using sub-pixel perspective tracking." },
            { key: "diamond_res", label: "Internal Resolution", kind: "choice", choices: ["1x (Native)", "2x (480p)", "4x (960p)"], default: "2x (480p)", hint: "Scale 3D geometry cleanly while keeping 2D sprites crisp." }
          ]
        },
        {
          id: "mednafen_psx_hw", name: "mednafen_psx_hw", kind: "Libretro Core", version: "0.9.44.1",
          license: "GPLv2", renderer: "Vulkan", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: true,
          sha256: "3d89f11a4420...e01b29d7", indexCrc32: "0x1E8704AC", authors: "Mednafen / Libretro", buildDate: "2026-10-30",
          binaryPath: "~/.local/share/emusen/cores/libretro/mednafen_psx_hw_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · Vulkan GPU · write saves only",
          desc: "Hosted Beetle PSX HW Libretro core with Vulkan hardware rendering.",
          options: [
            { key: "beetle_widescreen", label: "Widescreen Mode", kind: "switch", default: "false", hint: "Expand 3D camera frustum for 16:9 displays." }
          ]
        }
      ],
      firmware: [
        { file: "scph5501.bin", status: "Present", sizeLabel: "512 KiB", required: false, md5: "490f666e1afb15b7362b406ed1cea246", note: "Retail North American PlayStation BIOS verified. Diamond also offers an open kernel replacement." },
        { file: "scph5500.bin", status: "Optional", sizeLabel: "512 KiB", required: false, md5: "8dd7d5296a650fac7319bce665a6a53c", note: "Japanese PlayStation BIOS for NTSC-J imports." }
      ]
    },
    {
      id: "n64",
      name: "Nintendo 64",
      short: "N64",
      maker: "Nintendo",
      releaseYear: 1996,
      planet: 2,
      defaultCore: "MarsRT",
      nativeCore: "MarsRT",
      libretroCore: "mupen64plus_next",
      gameCount: 94,
      maxPlayers: 4,
      isTv: true,
      rumble: true,
      startsEmpty: false,
      controllerLayout: "n64",
      cheatsCodecs: ["n64.gs"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: "n64.pak",
      saveMediaLabel: "Controller Pak (123 Pages)",
      saveNote: "Cartridge save chip plus 4 removable Controller Paks (32 KiB / 123 data pages per port).",
      cores: [
        {
          id: "marsrt", name: "MarsRT", kind: "EmuSen Native Core", version: "1.1.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "f412bc09d81a...9142c570", indexCrc32: "0x91FA08B4", authors: "EmuSen Core Team", buildDate: "2026-11-22",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_marsrt.so",
          desc: "Native Nintendo 64 core with exact RSP/RDP reference timing, PIF/Rumble Pak, and Controller Pak support.",
          options: [
            { key: "mars_expansion", label: "Expansion Pak (8 MiB)", kind: "switch", default: "true", hint: "Provide 8 MiB RDRAM for games supporting high-resolution mode." },
            { key: "mars_vi_filter", label: "VI Anti-Aliasing", kind: "choice", choices: ["Authentic", "Sharp", "Off"], default: "Authentic", hint: "Control N64 video interface hardware de-dithering filter." }
          ]
        },
        {
          id: "mupen64plus_next", name: "mupen64plus_next", kind: "Libretro Core", version: "2.6-vulkan",
          license: "GPLv2", renderer: "Vulkan (ParaLLEl-RDP)", twoFacesLive: false,
          status: "Installed", hasUpdate: true, approved: true, hasRollback: true,
          sha256: "20c44e8b7d10...621a4f99", indexCrc32: "0x33D40C17", authors: "mupen64plus / GLideN64", buildDate: "2026-11-09",
          binaryPath: "~/.local/share/emusen/cores/libretro/mupen64plus_next_libretro.so",
          sandboxPerms: "Landlock: read ROM · Vulkan GPU · write saves only",
          desc: "Hosted Libretro N64 core with Vulkan ParaLLEl-RDP accuracy.",
          options: [
            { key: "mupen_upscale", label: "RDP Upscaling", kind: "choice", choices: ["1x", "2x", "4x"], default: "2x", hint: "Multi-sampled RDP internal resolution." }
          ]
        }
      ],
      firmware: []
    },
    {
      id: "md",
      name: "Sega Genesis",
      short: "Genesis",
      maker: "Sega",
      releaseYear: 1988,
      planet: 5,
      defaultCore: "Nephrite",
      nativeCore: "Nephrite",
      libretroCore: "genesis_plus_gx",
      gameCount: 142,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: false,
      controllerLayout: "md6",
      cheatsCodecs: ["md.ar", "md.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Saves stored in cartridge SRAM (.srm).",
      cores: [
        {
          id: "nephrite", name: "Nephrite", kind: "EmuSen Native Core", version: "1.3.2 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "8c229b41e07f...551a9d38", indexCrc32: "0x67CA011E", authors: "EmuSen Core Team", buildDate: "2026-11-21",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_nephrite.so",
          desc: "Native Mega Drive / Genesis core with authentic YM2612 FM ladder distortion and Sega CD support.",
          options: [
            { key: "nephrite_ladder", label: "YM2612 Ladder Effect", kind: "switch", default: "true", hint: "Model Model 1 Mega Drive DAC crossover character." }
          ]
        },
        {
          id: "genesis_plus_gx", name: "genesis_plus_gx", kind: "Libretro Core", version: "1.7.5",
          license: "Non-commercial", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "a107c4992d14...09c12e7b", indexCrc32: "0x59EA230B", authors: "Eke-Eke", buildDate: "2026-10-14",
          binaryPath: "~/.local/share/emusen/cores/libretro/genesis_plus_gx_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · write saves only",
          desc: "Hosted Genesis Plus GX Libretro core.",
          options: []
        }
      ],
      firmware: [
        { file: "bios_MD.bin", status: "Optional", sizeLabel: "2 KiB", required: false, md5: "45e298905a08f9cfb38fd50222128f4d", note: "Optional 2 KiB TMSS boot ROM; runs cleanly without it." }
      ]
    },
    {
      id: "nes",
      name: "Nintendo Entertainment System",
      short: "NES",
      maker: "Nintendo",
      releaseYear: 1983,
      planet: 0,
      defaultCore: "MoonRT",
      nativeCore: "MoonRT",
      libretroCore: "nestopia",
      gameCount: 312,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: false,
      controllerLayout: "nes",
      cheatsCodecs: ["nes.raw", "nes.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Battery-backed PRG RAM saved per cartridge (.srm).",
      cores: [
        {
          id: "moonrt", name: "MoonRT", kind: "EmuSen Native Core", version: "1.5.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "10de44c98b12...37d890aa", indexCrc32: "0x11AB9402", authors: "EmuSen Core Team", buildDate: "2026-11-25",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_moonrt.so",
          desc: "Reference-grade NES core with broad mapper support and sub-frame input latency.",
          options: [
            { key: "moon_sprite_limit", label: "Remove 8-Sprite Limit", kind: "switch", default: "false", hint: "Reduce sprite flicker beyond authentic NES hardware limits." }
          ]
        },
        {
          id: "nestopia", name: "nestopia", kind: "Libretro Core", version: "1.52.1",
          license: "GPLv2", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "558ab9012f4c...11cd7709", indexCrc32: "0x24BC7011", authors: "Martin Freij / Libretro", buildDate: "2026-10-08",
          binaryPath: "~/.local/share/emusen/cores/libretro/nestopia_libretro.so",
          sandboxPerms: "Landlock: read ROM · write saves only",
          desc: "Hosted Nestopia UE Libretro core.",
          options: []
        }
      ],
      firmware: []
    },
    {
      id: "gb",
      name: "Game Boy",
      short: "GB",
      maker: "Nintendo",
      releaseYear: 1989,
      planet: 3,
      defaultCore: "MercuryRT",
      nativeCore: "MercuryRT",
      libretroCore: "sameboy",
      gameCount: 92,
      maxPlayers: 1,
      isTv: false,
      rumble: true,
      startsEmpty: false,
      controllerLayout: "gb",
      cheatsCodecs: ["gb.gs", "gb.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Cartridge battery RAM (.srm).",
      cores: [
        {
          id: "mercuryrt", name: "MercuryRT", kind: "EmuSen Native Core", version: "1.2.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "62a19fc034e1...bc492018", indexCrc32: "0x90EF2311", authors: "EmuSen Core Team", buildDate: "2026-11-20",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_mercuryrt.so",
          desc: "Accurate DMG & Game Boy Color core with DMG palette selection and rumble cartridge support.",
          options: [
            { key: "mercury_palette", label: "DMG Screen Palette", kind: "choice", choices: ["Pocket Grey", "Classic Olive", "Backlit Coral"], default: "Classic Olive", hint: "Choose LCD tint for monochrome Game Boy software." }
          ]
        },
        {
          id: "sameboy", name: "sameboy", kind: "Libretro Core", version: "0.16.4",
          license: "MIT", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "418ec7b09d12...a38c9910", indexCrc32: "0x7710A2B9", authors: "Lior Halphon", buildDate: "2026-10-19",
          binaryPath: "~/.local/share/emusen/cores/libretro/sameboy_libretro.so",
          sandboxPerms: "Landlock: read ROM · write saves only",
          desc: "Hosted SameBoy Libretro core.",
          options: []
        }
      ],
      firmware: []
    },
    {
      id: "gbc",
      name: "Game Boy Color",
      short: "GBC",
      maker: "Nintendo",
      releaseYear: 1998,
      planet: 3,
      defaultCore: "MercuryRT",
      nativeCore: "MercuryRT",
      libretroCore: "sameboy",
      gameCount: 76,
      maxPlayers: 1,
      isTv: false,
      rumble: true,
      startsEmpty: false,
      controllerLayout: "gb",
      cheatsCodecs: ["gb.gs", "gb.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Cartridge battery RAM (.srm).",
      cores: [
        {
          id: "mercuryrt", name: "MercuryRT", kind: "EmuSen Native Core", version: "1.2.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "62a19fc034e1...bc492018", indexCrc32: "0x90EF2311", authors: "EmuSen Core Team", buildDate: "2026-11-20",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_mercuryrt.so",
          desc: "Accurate Game Boy Color core with GBC color correction and cartridge rumble.",
          options: [
            { key: "mercury_color_corr", label: "LCD Color Correction", kind: "switch", default: "true", hint: "Match physical reflective GBC panel gamma." }
          ]
        },
        {
          id: "sameboy", name: "sameboy", kind: "Libretro Core", version: "0.16.4",
          license: "MIT", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "418ec7b09d12...a38c9910", indexCrc32: "0x7710A2B9", authors: "Lior Halphon", buildDate: "2026-10-19",
          binaryPath: "~/.local/share/emusen/cores/libretro/sameboy_libretro.so",
          sandboxPerms: "Landlock: read ROM · write saves only",
          desc: "Hosted SameBoy Libretro core.",
          options: []
        }
      ],
      firmware: []
    },
    {
      id: "ps2",
      name: "PlayStation 2",
      short: "PS2",
      maker: "Sony",
      releaseYear: 2000,
      planet: 7,
      defaultCore: "pcee2",
      nativeCore: "Sapphire",
      libretroCore: "pcee2",
      gameCount: 64,
      maxPlayers: 2,
      isTv: true,
      rumble: true,
      startsEmpty: true,
      controllerLayout: "ps2-ds",
      cheatsCodecs: ["ps2.pnach"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: "ps2.card",
      saveMediaLabel: "Memory Card (PS2 · 8 MiB)",
      saveNote: "Dual 8 MiB (16,384-page) PS2 Memory Cards plus console EEPROM (ps2.nvm); boots OSDSYS without a disc.",
      cores: [
        {
          id: "pcee2", name: "pcee2", kind: "Libretro Core", version: "2.2.0-vulkan",
          license: "GPLv3", renderer: "Vulkan", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: true,
          sha256: "b881f20c391a...774e1209", indexCrc32: "0x49AA8810", authors: "PCSX2 / EmuSen Build", buildDate: "2026-11-12",
          binaryPath: "~/.local/share/emusen/cores/libretro/pcee2_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · Vulkan GPU · write saves only",
          desc: "Default PlayStation 2 core while Sapphire completes its clean-room bit-accurate rebuild.",
          options: [
            { key: "pcee2_res", label: "Internal Resolution", kind: "choice", choices: ["1x (Native)", "2x (720p)", "3x (1080p)"], default: "2x (720p)", hint: "Vulkan GS upscaling multiplier." },
            { key: "pcee2_deinterlace", label: "Deinterlacing", kind: "choice", choices: ["Automatic", "Motion Adaptive", "Weave"], default: "Motion Adaptive", hint: "Smooth 480i interlaced PlayStation 2 video." }
          ]
        },
        {
          id: "sapphire", name: "Sapphire", kind: "EmuSen Native Core", version: "0.4.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle / Byte [Live] · Clean-Room Rebuild [Planned]", twoFacesLive: true,
          status: "Installed", hasUpdate: true, approved: true, hasRollback: false,
          sha256: "c4102ee9b831...8a112c40", indexCrc32: "0x55D190C8", authors: "EmuSen Core Team", buildDate: "2026-11-26",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_sapphire.so",
          desc: "EmuSen's native PlayStation 2 core with live board.round Cycle/Byte execution switch; clean-room bit-accurate rebuild planned.",
          options: [
            { key: "sapphire_face", label: "Execution Face (board.round)", kind: "choice", choices: ["Cycle Reference (0)", "Byte Batched (Live)"], default: "Byte Batched (Live)", hint: "Live Cycle vs Byte execution face exposed on Sapphire." }
          ]
        }
      ],
      firmware: [
        { file: "ps2-0230a-20080220.bin", status: "Present", sizeLabel: "4.0 MiB", required: true, md5: "7d7c588d8f75c6e463fa2c6f4be2ef02", note: "Retail PS2 SCPH-90001 USA BIOS verified (required; no open replacement)." }
      ]
    },
    {
      id: "saturn",
      name: "Sega Saturn",
      short: "Saturn",
      maker: "Sega",
      releaseYear: 1994,
      planet: -1,
      defaultCore: "mednafen_saturn",
      nativeCore: "Zoisite (Reserved)",
      libretroCore: "mednafen_saturn",
      gameCount: 52,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: true,
      controllerLayout: "saturn",
      cheatsCodecs: [],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveMediaLabel: "Saturn Internal / Cart (Direct Editing Planned)",
      saveNote: "Internal & cartridge backup RAM handled by core; direct EmuSen Memory Card browsing is [Planned].",
      cores: [
        {
          id: "mednafen_saturn", name: "mednafen_saturn", kind: "Libretro Core", version: "1.32.1",
          license: "GPLv2", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: false, hasRollback: false,
          sha256: "91c7d82a4f10...6e204b19", indexCrc32: "0x80B24F31", authors: "Mednafen / Libretro", buildDate: "2026-11-15",
          binaryPath: "~/.local/share/emusen/cores/libretro/mednafen_saturn_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · write saves only (approval required before launch)",
          desc: "Hosted Beetle Saturn Libretro core with high VDP1/VDP2 accuracy (requires SHA-256 trust approval).",
          options: [
            { key: "saturn_cart", label: "Cartridge Slot", kind: "choice", choices: ["Auto", "4M RAM Expansion", "Backup Memory"], default: "Auto", hint: "Automatically attach 1M/4M RAM carts for fighting games." }
          ]
        },
        {
          id: "zoisite", name: "Zoisite", kind: "Reserved Native Core", version: "Not started",
          license: "EmuSen Native", renderer: "Reserved [Planned]", twoFacesLive: false,
          status: "Reserved", hasUpdate: false, approved: false, hasRollback: false,
          sha256: "—", indexCrc32: "—", authors: "EmuSen Core Team", buildDate: "Planned",
          binaryPath: "Not yet built",
          desc: "Reserved EmuSen native Saturn core slot.",
          options: []
        }
      ],
      firmware: [
        { file: "sega_101.bin", status: "Present", sizeLabel: "512 KiB", required: true, md5: "85ec9ca47d8f6807718151cbcca8b964", note: "Sega Saturn JP BIOS verified for NTSC-J discs." },
        { file: "mpr-17933.bin", status: "Missing required", sizeLabel: "512 KiB", required: true, md5: "3240872c70984b6cbfda1586cab68dbe", note: "US/EU Saturn BIOS missing from firmware folder (required for North American & PAL discs)." }
      ]
    },
    {
      id: "dreamcast",
      name: "Sega Dreamcast",
      short: "Dreamcast",
      maker: "Sega",
      releaseYear: 1998,
      planet: -1,
      defaultCore: "flycast",
      nativeCore: "Kunzite (Reserved)",
      libretroCore: "flycast",
      gameCount: 38,
      maxPlayers: 4,
      isTv: true,
      rumble: true,
      startsEmpty: true,
      controllerLayout: "dreamcast",
      cheatsCodecs: [],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveMediaLabel: "Dreamcast VMU (Direct Editing Planned)",
      saveNote: "VMU saves managed per port by flycast; direct EmuSen VMU block browsing is [Planned].",
      cores: [
        {
          id: "flycast", name: "flycast", kind: "Libretro Core", version: "2.3-vulkan",
          license: "GPLv2", renderer: "Vulkan", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: true,
          sha256: "e18f042c7a1b...33019f44", indexCrc32: "0x62C911D8", authors: "flyinghead / Libretro", buildDate: "2026-11-11",
          binaryPath: "~/.local/share/emusen/cores/libretro/flycast_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · Vulkan GPU · write saves only",
          desc: "Hosted Flycast Vulkan core with per-pixel alpha sorting and HLE BIOS support.",
          options: [
            { key: "flycast_per_pixel", label: "Per-Pixel Alpha Sorting", kind: "switch", default: "true", hint: "Accurate PowerVR2 order-independent transparency." }
          ]
        },
        {
          id: "kunzite", name: "Kunzite", kind: "Reserved Native Core", version: "Not started",
          license: "EmuSen Native", renderer: "Reserved [Planned]", twoFacesLive: false,
          status: "Reserved", hasUpdate: false, approved: false, hasRollback: false,
          sha256: "—", indexCrc32: "—", authors: "EmuSen Core Team", buildDate: "Planned",
          binaryPath: "Not yet built",
          desc: "Reserved EmuSen native Dreamcast core slot.",
          options: []
        }
      ],
      firmware: [
        { file: "dc_boot.bin", status: "Optional", sizeLabel: "2.0 MiB", required: false, md5: "e10c53c2f8b90bab96ead2d368858623", note: "Optional retail Dreamcast BIOS; flycast HLEs boot cleanly when absent." }
      ]
    },
    {
      id: "sms",
      name: "Sega Master System",
      short: "SMS",
      maker: "Sega",
      releaseYear: 1985,
      planet: 4,
      defaultCore: "Endou",
      nativeCore: "Endou",
      libretroCore: "genesis_plus_gx",
      gameCount: 28,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: true,
      controllerLayout: "sms",
      cheatsCodecs: ["sms.par", "sms.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Cartridge battery RAM (.srm).",
      cores: [
        {
          id: "endou", name: "Endou", kind: "EmuSen Native Core", version: "1.1.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "3f219ab7c08e...4d881a02", indexCrc32: "0x4A91E05C", authors: "EmuSen Core Team", buildDate: "2026-11-19",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_endou.so",
          desc: "Native Sega Master System / SG-1000 core with YM2413 FM sound unit.", options: []
        },
        {
          id: "genesis_plus_gx", name: "genesis_plus_gx", kind: "Libretro Core", version: "1.7.5",
          license: "Non-commercial", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "a107c4992d14...09c12e7b", indexCrc32: "0x59EA230B", authors: "Eke-Eke", buildDate: "2026-10-14",
          binaryPath: "~/.local/share/emusen/cores/libretro/genesis_plus_gx_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · write saves only",
          desc: "Hosted Genesis Plus GX core.", options: []
        }
      ],
      firmware: [
        { file: "bios_sms1.sms", status: "Open replacement", sizeLabel: "8 KiB", required: false, md5: "00000000000000000000000000000000", note: "Optional SMS boot ROM; Endou includes an open boot replacement." }
      ]
    },
    {
      id: "mcd",
      name: "Sega CD",
      short: "Sega CD",
      maker: "Sega",
      releaseYear: 1991,
      planet: 5,
      defaultCore: "Nephrite",
      nativeCore: "Nephrite",
      libretroCore: "genesis_plus_gx",
      gameCount: 16,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: true,
      controllerLayout: "mcd",
      cheatsCodecs: ["md.ar", "md.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: "mcd.ramcart",
      saveMediaLabel: "MCD Backup RAM (8 KiB) + RAM Cart (128 KiB)",
      saveNote: "8 KiB Internal Backup RAM (mcd.backup) + 128 KiB RAM Cart (mcd.ramcart).",
      cores: [
        {
          id: "nephrite", name: "Nephrite", kind: "EmuSen Native Core", version: "1.3.2 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "8c229b41e07f...551a9d38", indexCrc32: "0x67CA011E", authors: "EmuSen Core Team", buildDate: "2026-11-21",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_nephrite.so",
          desc: "Native Sega CD / Mega-CD support built into Nephrite.", options: []
        },
        {
          id: "genesis_plus_gx", name: "genesis_plus_gx", kind: "Libretro Core", version: "1.7.5",
          license: "Non-commercial", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "a107c4992d14...09c12e7b", indexCrc32: "0x59EA230B", authors: "Eke-Eke", buildDate: "2026-10-14",
          binaryPath: "~/.local/share/emusen/cores/libretro/genesis_plus_gx_libretro.so",
          sandboxPerms: "Landlock: read ROM/BIOS · write saves only",
          desc: "Hosted Genesis Plus GX core.", options: []
        }
      ],
      firmware: [
        { file: "bios_CD_U.bin", status: "Open replacement", sizeLabel: "128 KiB", required: false, md5: "2efd74e3232ff260e371b99f84024f7f", note: "Optional Sega CD USA BIOS; Nephrite includes an open BIOS replacement." }
      ]
    },
    {
      id: "32x",
      name: "Sega 32X",
      short: "32X",
      maker: "Sega",
      releaseYear: 1994,
      planet: -1,
      defaultCore: "picodrive",
      nativeCore: "Nephrite (32X Stub)",
      libretroCore: "picodrive",
      gameCount: 8,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: false,
      controllerLayout: "32x",
      cheatsCodecs: ["md.ar", "md.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "Cartridge battery RAM (.srm).",
      cores: [
        {
          id: "picodrive", name: "picodrive", kind: "Libretro Core", version: "2.05",
          license: "MAME", renderer: "Software", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "0d91e27c5b44...184e770c", indexCrc32: "0xD04177A2", authors: "notaz / Libretro", buildDate: "2026-10-12",
          binaryPath: "~/.local/share/emusen/cores/libretro/picodrive_libretro.so",
          sandboxPerms: "Landlock: read ROM · write saves only",
          desc: "Default hosted Sega 32X core while Nephrite 32X matures.", options: []
        },
        {
          id: "nephrite", name: "Nephrite (32X)", kind: "EmuSen Native Core", version: "0.2.0 (Stub)",
          license: "EmuSen Native", renderer: "In Development [Planned]", twoFacesLive: false,
          status: "Available", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "8c229b41e07f...551a9d38", indexCrc32: "0x67CA011F", authors: "EmuSen Core Team", buildDate: "2026-11-21",
          binaryPath: "Available for install",
          desc: "Experimental 32X SH-2 dual-CPU feature inside Nephrite.", options: []
        }
      ],
      firmware: []
    },
    {
      id: "sg1000",
      name: "Sega SG-1000",
      short: "SG-1000",
      maker: "Sega",
      releaseYear: 1983,
      planet: 4,
      defaultCore: "Endou",
      nativeCore: "Endou",
      libretroCore: "genesis_plus_gx",
      gameCount: 12,
      maxPlayers: 2,
      isTv: true,
      rumble: false,
      startsEmpty: false,
      controllerLayout: "sg1000",
      cheatsCodecs: ["sms.par", "sms.gg"],
      firmwareDir: "~/.local/share/emusen/firmware",
      saveMedia: null,
      saveNote: "SG-1000 games do not use persistent save memory.",
      cores: [
        {
          id: "endou", name: "Endou", kind: "EmuSen Native Core", version: "1.1.0 (ABI v1)",
          license: "EmuSen Native", renderer: "Cycle Reference [Live] · Byte Face [Planned]", twoFacesLive: false,
          status: "Installed", hasUpdate: false, approved: true, hasRollback: false,
          sha256: "3f219ab7c08e...4d881a02", indexCrc32: "0x4A91E05C", authors: "EmuSen Core Team", buildDate: "2026-11-19",
          binaryPath: "~/.local/share/emusen/cores/native/libemusen_endou.so",
          desc: "Native Sega SG-1000 core sharing Endou's TMS9918A VDP.", options: []
        }
      ],
      firmware: []
    }
  ];

  // Real scraped artwork + MP4 previews from Legion Go S (../real-media/)
  const REAL_MEDIA_BY_ID = {
    chrono_trigger: { slug: "chrono-trigger", ext: "png" },
    castlevania_sotn: { slug: "symphony-of-the-night", ext: "png" },
    ocarina_of_time: { slug: "ocarina-of-time", ext: "png" },
    zelda_lttp: { slug: "link-to-the-past", ext: "png" },
    ff6: { slug: "final-fantasy-iii", ext: "png" },
    super_mario_world: { slug: "super-mario-world", ext: "png" },
    dkc: { slug: "dkc", ext: "png" },
    banjo_kazooie: { slug: "banjo-kazooie", ext: "png" },
    crash_warped: { slug: "crash-warped", ext: "png" },
    sonic_2: { slug: "sonic-2", ext: "png" },
    metroid_nes: { slug: "metroid-nes", ext: "png" }
  };

  function realMediaMap(slug) {
    return {
      cover: `../real-media/covers/${slug}.png`,
      box3d: `../real-media/3dboxes/${slug}.png`,
      fanart: `../real-media/fanart/${slug}.jpg`,
      marquee: `../real-media/marquees/${slug}.png`,
      screenshot: `../real-media/screenshots/${slug}.png`,
      video: `../real-media/videos/${slug}.mp4`,
      backcover: `../real-media/backcovers/${slug}.png`,
      miximage: `../real-media/miximages/${slug}.png`,
      physical: `../real-media/physicalmedia/${slug}.png`,
      titlescreen: `../real-media/titlescreens/${slug}.png`
    };
  }

  // Rich game library across all active systems (zero unstarted GBA/reserved games)
  const GAMES = [
    {
      id: "chrono_trigger",
      title: "Chrono Trigger",
      sortName: "Chrono Trigger",
      collectionSortName: "Chrono Trigger",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1995,
      releaseDate: "1995-08-22",
      dev: "Square",
      publisher: "Square",
      genre: "Role-Playing",
      players: "1-2",
      rating: "1.0",
      displayRating: "5.0",
      played: "14h 20m",
      playedMin: 860,
      timesPlayed: 22,
      lastPlayed: "Paused · Today, 9:12 PM",
      lastPlayedTs: 1764285000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#142152", c2: "#E86F2C", c3: "#5BC0EB", accent: "#F7C862", theme: "time",
      tagline: "THE PENDULUM OF EPOCHS",
      description: "Journey across seven eras from 65,000,000 B.C. to the ruined future of 2300 A.D. to stop Lavos. Suspended right at Leene Square's Millennial Fair.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Chrono Trigger (USA).sfc", size: "4.0 MiB", sha256: "7b2e19c4...", layers: [
        { id: "ct1", name: "MSU-1 Orchestral Audio.bps", type: "BPS", enabled: true, desc: "CD-quality orchestral soundtrack support" }
      ]},
      chd: null,
      states: [
        { slot: 0, label: "Auto-Save", place: "Leene Square · 1000 A.D.", when: "Today, 9:12 PM", kind: "chrono_fair" },
        { slot: 1, label: "Slot 1", place: "End of Time · Spekkio", when: "Yesterday", kind: "chrono_fair" },
        { slot: 2, label: "Slot 2", place: "12,000 B.C. Zeal Palace", when: "3 days ago", kind: "chrono_fair" }
      ],
      cheats: [
        { id: "ct_all_tech", desc: "Fast Tech Points (2×)", code: "C289A1:EA", on: false },
        { id: "ct_max_gil", desc: "999,999 Gold", code: "7E2C50:3F420F", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "ocarina_of_time",
      title: "The Legend of Zelda: Ocarina of Time",
      sortName: "Legend of Zelda Ocarina of Time",
      collectionSortName: "Zelda 05",
      systemId: "n64",
      console: "Nintendo 64",
      consoleShort: "N64",
      year: 1998,
      releaseDate: "1998-11-23",
      dev: "Nintendo EAD",
      publisher: "Nintendo",
      genre: "Action-Adventure",
      players: "1",
      rating: "1.0",
      displayRating: "5.0",
      played: "18h 05m",
      playedMin: 1085,
      timesPlayed: 20,
      lastPlayed: "Yesterday",
      lastPlayedTs: 1764240000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0F2B1D", c2: "#2B7A4B", c3: "#F5C242", accent: "#6EE7B7", theme: "fantasy",
      tagline: "HYRULE ACROSS SEVEN YEARS",
      description: "Wield the Ocarina of Time and the Master Sword across Hyrule's temples to stop Ganondorf's claim on the Triforce.",
      pkg: { status: "ok", path: "~/Documents/Roms/n64/Legend of Zelda, The - Ocarina of Time (USA).z64", size: "32.0 MiB", sha256: "cd09029d...", layers: [] },
      chd: null,
      states: [
        { slot: 0, label: "Auto-Save", place: "Temple of Time", when: "Yesterday", kind: "metroid_2" },
        { slot: 1, label: "Slot 1", place: "Kokiri Forest", when: "3 days ago", kind: "metroid_1" }
      ],
      cheats: [
        { id: "oot_hearts", desc: "Infinite Hearts", code: "8011A601:0140", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "banjo_kazooie",
      title: "Banjo-Kazooie",
      sortName: "Banjo Kazooie",
      collectionSortName: "Banjo 01",
      systemId: "n64",
      console: "Nintendo 64",
      consoleShort: "N64",
      year: 1998,
      releaseDate: "1998-06-29",
      dev: "Rare",
      publisher: "Nintendo",
      genre: "Platformer",
      players: "1",
      rating: "0.96",
      displayRating: "4.8",
      played: "9h 15m",
      playedMin: 555,
      timesPlayed: 11,
      lastPlayed: "3 days ago",
      lastPlayedTs: 1764080000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#142B52", c2: "#D97706", c3: "#FACC15", accent: "#60A5FA", theme: "fantasy",
      tagline: "SPIRAL MOUNTAIN TO GRUNTILDA'S LAIR",
      description: "Collect Jiggies and musical notes across nine whimsical worlds to rescue Tooty from Gruntilda's tower.",
      pkg: { status: "ok", path: "~/Documents/Roms/n64/Banjo-Kazooie (USA).z64", size: "16.0 MiB", sha256: "20b712a4...", layers: [] },
      chd: null,
      states: [
        { slot: 1, label: "Slot 1", place: "Treasure Trove Cove", when: "3 days ago", kind: "metroid_4" }
      ],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "crash_warped",
      title: "Crash Bandicoot: Warped",
      sortName: "Crash Bandicoot Warped",
      collectionSortName: "Crash 03",
      systemId: "psx",
      console: "PlayStation",
      consoleShort: "PS1",
      year: 1998,
      releaseDate: "1998-10-31",
      dev: "Naughty Dog",
      publisher: "Sony Computer Entertainment",
      genre: "Platformer",
      players: "1",
      rating: "0.96",
      displayRating: "4.8",
      played: "5h 40m",
      playedMin: 340,
      timesPlayed: 9,
      lastPlayed: "4 days ago",
      lastPlayedTs: 1763980000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#2A1542", c2: "#E65C1C", c3: "#FACC15", accent: "#38BDF8", theme: "time",
      tagline: "TIME TWISTER MACHINE",
      description: "Spin through medieval dungeons, Arabian rooftops, and underwater ruins with Crash and Coco to recover the Time Crystals.",
      pkg: { status: "ok", path: "~/Documents/Roms/psx/Crash Bandicoot - Warped (USA).chd", size: "312 MiB", sha256: "89c41ef2...", layers: [] },
      chd: { applicable: true, status: "verified", rawMb: 540, chdMb: 312 },
      states: [
        { slot: 0, label: "Auto-Save", place: "Warp Room 3", when: "4 days ago", kind: "metroid_3" }
      ],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "super_metroid",
      title: "Super Metroid",
      sortName: "Super Metroid",
      collectionSortName: "Metroid 03",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1994,
      releaseDate: "1994-04-18",
      dev: "Nintendo R&D1 / Intelligent Systems",
      publisher: "Nintendo",
      genre: "Action-Adventure",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "8h 45m",
      playedMin: 525,
      timesPlayed: 14,
      lastPlayed: "2 days ago",
      lastPlayedTs: 1764100000,
      fav: true,
      hidden: false,
      completed: true,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "Auto",
      crop: null,
      c1: "#0B1D3A", c2: "#D93848", c3: "#F5A623", accent: "#38E2B0", theme: "scifi",
      tagline: "RETURN TO PLANET ZEBES",
      description: "Descend through Zebes' interconnected caverns to recover the last Metroid hatchling from Ridley and Mother Brain. Saved automatically inside Norfair Lower Sector.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Super Metroid (USA).sfc", size: "3.0 MiB", sha256: "da957f0d...", layers: [
        { id: "l1", name: "Super Metroid Redux v2.3.ips", type: "IPS", enabled: true, desc: "Optional physics & map quality-of-life patch" },
        { id: "l2", name: "Widescreen HUD Fix.bps", type: "BPS", enabled: false, desc: "Adjust HUD status bars for 16:9 overlays" }
      ]},
      chd: null,
      states: [
        { slot: 0, label: "Auto-Save", place: "Norfair Lower Sector", when: "2 days ago", kind: "metroid_0" },
        { slot: 1, label: "Slot 1", place: "Crateria Landing Site", when: "4 days ago", kind: "metroid_1" },
        { slot: 2, label: "Slot 2", place: "Brinstar Green Shaft", when: "2 days ago", kind: "metroid_2" },
        { slot: 3, label: "Slot 3", place: "Kraid Lair Gate", when: "1 week ago", kind: "metroid_3" },
        { slot: 4, label: "Slot 4", place: "Maridia Tube", when: "2 weeks ago", kind: "metroid_4" }
      ],
      cheats: [
        { id: "sm_inf_energy", desc: "Infinite Energy Tanks", code: "7E09C2:E703", on: false },
        { id: "sm_inf_missiles", desc: "Infinite Missiles & Super Missiles", code: "7E09C6:E703", on: true },
        { id: "sm_moon_jump", desc: "High Jump Gravity Assist", code: "7E0B42:0400", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "castlevania_sotn",
      title: "Castlevania: Symphony of the Night",
      sortName: "Castlevania Symphony of the Night",
      collectionSortName: "Castlevania SOTN",
      systemId: "psx",
      console: "PlayStation",
      consoleShort: "PS1",
      year: 1997,
      releaseDate: "1997-10-02",
      dev: "Konami Computer Entertainment Tokyo",
      publisher: "Konami",
      genre: "Action-Adventure",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "11h 12m",
      playedMin: 672,
      timesPlayed: 16,
      lastPlayed: "Yesterday",
      lastPlayedTs: 1764200000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: "PS1 Action",
      standard: "Auto",
      crop: { mode: "tv", left: 4, right: 4, top: 2, bottom: 2 },
      c1: "#160C28", c2: "#9B1D47", c3: "#4A6FA5", accent: "#E899AE", theme: "gothic",
      tagline: "NOCTURNE IN THE MOONLIGHT",
      description: "Explore Dracula's inverted castle as Alucard with relic transformations, RPG leveling, and hidden Inverted Keep chambers.",
      pkg: { status: "ok", path: "~/Documents/Roms/psx/Castlevania - SOTN (USA).chd", size: "388 MiB", sha256: "c94e22b1...", layers: [] },
      chd: { applicable: true, status: "verified", rawMb: 642, chdMb: 388 },
      states: [
        { slot: 0, label: "Auto-Save", place: "Long Library", when: "Yesterday", kind: "metroid_0" },
        { slot: 1, label: "Slot 1", place: "Marble Gallery Clock", when: "3 days ago", kind: "metroid_1" },
        { slot: 2, label: "Slot 2", place: "Inverted Chapel", when: "5 days ago", kind: "metroid_3" }
      ],
      cheats: [
        { id: "sotn_luck", desc: "Max Luck (99) Item Drops", code: "80097BB0:0063", on: false },
        { id: "sotn_hearts", desc: "Infinite Hearts", code: "80097BA8:03E7", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "ff7",
      title: "Final Fantasy VII",
      sortName: "Final Fantasy VII",
      collectionSortName: "Final Fantasy 07",
      systemId: "psx",
      console: "PlayStation",
      consoleShort: "PS1",
      year: 1997,
      releaseDate: "1997-09-07",
      dev: "Square",
      publisher: "Sony Computer Entertainment",
      genre: "Role-Playing",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "24h 10m",
      playedMin: 1450,
      timesPlayed: 31,
      lastPlayed: "3 days ago",
      lastPlayedTs: 1764020000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0B1E26", c2: "#185A56", c3: "#4CD4B0", accent: "#6FF7D0", theme: "mako",
      tagline: "PLANET MIDGAR AWAKENS",
      description: "Join Cloud Strife and AVALANCHE against Shinra's mako reactors and Sephiroth across three discs of materia combat.",
      pkg: { status: "ok", path: "~/Documents/Roms/psx/Final Fantasy VII (USA).m3u", size: "1.34 GiB", sha256: "f412ab08...", layers: [] },
      chd: { applicable: true, status: "uncompressed", rawMb: 1980, chdMb: null },
      states: [
        { slot: 0, label: "Auto-Save", place: "Midgar Reactor No. 1", when: "3 days ago", kind: "ff7_t1" },
        { slot: 1, label: "Slot 1", place: "Cosmo Canyon", when: "6 days ago", kind: "ff7_t2" },
        { slot: 2, label: "Slot 2", place: "Northern Crater (Disc 2)", when: "1 week ago", kind: "ff7_t3" }
      ],
      cheats: [
        { id: "ff7_ap", desc: "4× Materia AP Gain", code: "8009D2B0:0004", on: false },
        { id: "ff7_enc", desc: "No Random Encounters", code: "8007173C:0000", on: false }
      ],
      discs: [
        { num: 1, label: "Disc 1 · Midgar & Continent", file: "Final Fantasy VII (USA) (Disc 1).chd" },
        { num: 2, label: "Disc 2 · Weapons & Crater", file: "Final Fantasy VII (USA) (Disc 2).chd" },
        { num: 3, label: "Disc 3 · Northern Cave Finale", file: "Final Fantasy VII (USA) (Disc 3).chd" }
      ],
      activeDisc: 2,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "zelda_lttp",
      title: "The Legend of Zelda: A Link to the Past",
      sortName: "Legend of Zelda A Link to the Past",
      collectionSortName: "Zelda 03",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1991,
      releaseDate: "1991-11-21",
      dev: "Nintendo EAD",
      publisher: "Nintendo",
      genre: "Action-Adventure",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "6h 05m",
      playedMin: 365,
      timesPlayed: 9,
      lastPlayed: "5 days ago",
      lastPlayedTs: 1763850000,
      fav: true,
      hidden: false,
      completed: true,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "Auto",
      crop: null,
      c1: "#102E24", c2: "#2C7A4B", c3: "#E3B23C", accent: "#72E2A0", theme: "fantasy",
      tagline: "TWO WORLDS, ONE BLADE",
      description: "Traverse Hyrule's Light and Dark Worlds to rescue the seven maidens and wield the Master Sword against Ganon.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Legend of Zelda, The - A Link to the Past (USA).sfc", size: "1.0 MiB", sha256: "777aac2f...", layers: [] },
      chd: null,
      states: [
        { slot: 0, label: "Auto-Save", place: "Dark World · Turtle Rock", when: "5 days ago", kind: "metroid_2" }
      ],
      cheats: [
        { id: "lttp_magic", desc: "Infinite Magic Meter", code: "7EF36E:80", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "mario_kart_64",
      title: "Mario Kart 64",
      sortName: "Mario Kart 64",
      collectionSortName: "Mario Kart 64",
      systemId: "n64",
      console: "Nintendo 64",
      consoleShort: "N64",
      year: 1996,
      releaseDate: "1996-12-14",
      dev: "Nintendo EAD",
      publisher: "Nintendo",
      genre: "Racing",
      players: "1-4",
      rating: "0.94",
      displayRating: "4.7",
      played: "4h 50m",
      playedMin: 290,
      timesPlayed: 11,
      lastPlayed: "1 week ago",
      lastPlayedTs: 1763680000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#142E6E", c2: "#D62839", c3: "#F2C12E", accent: "#FFE066", theme: "racing",
      tagline: "FOUR-PLAYER GRAND PRIX",
      description: "Four-player split-screen kart racing and Battle Mode arenas across 16 Mushroom Kingdom cups.",
      pkg: { status: "ok", path: "~/Documents/Roms/n64/Mario Kart 64 (USA).z64", size: "12.0 MiB", sha256: "d17f01a8...", layers: [] },
      chd: null,
      states: [
        { slot: 1, label: "Slot 1", place: "Rainbow Road 150cc", when: "1 week ago", kind: "metroid_1" }
      ],
      cheats: [
        { id: "mk64_allcups", desc: "Unlock Extra Mirror Mode", code: "8018ED40:0001", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Manual"]
    },
    {
      id: "sonic_2",
      title: "Sonic the Hedgehog 2",
      sortName: "Sonic the Hedgehog 2",
      collectionSortName: "Sonic 02",
      systemId: "md",
      console: "Sega Genesis",
      consoleShort: "Genesis",
      year: 1992,
      releaseDate: "1992-11-24",
      dev: "Sega Technical Institute",
      publisher: "Sega",
      genre: "Platformer",
      players: "1-2",
      rating: "0.96",
      displayRating: "4.8",
      played: "2h 15m",
      playedMin: 135,
      timesPlayed: 7,
      lastPlayed: "2 weeks ago",
      lastPlayedTs: 1763100000,
      fav: false,
      hidden: false,
      completed: true,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0D1B4C", c2: "#1C5FD6", c3: "#F59E0B", accent: "#60A5FA", theme: "speed",
      tagline: "EMERALD HILL ZONE",
      description: "Blast through Emerald Hill, Chemical Plant, and Casino Night with Tails in two-player co-op or split-screen versus.",
      pkg: { status: "ok", path: "~/Documents/Roms/md/Sonic The Hedgehog 2 (World).md", size: "1.0 MiB", sha256: "9b1a4421...", layers: [] },
      chd: null,
      states: [
        { slot: 1, label: "Slot 1", place: "Chemical Plant Act 2", when: "2 weeks ago", kind: "metroid_4" }
      ],
      cheats: [
        { id: "s2_debug", desc: "Enable Level Select & Debug", code: "FFFE00:0001", on: false }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "panzer_dragoon_saga",
      title: "Panzer Dragoon Saga",
      sortName: "Panzer Dragoon Saga",
      collectionSortName: "Panzer Dragoon Saga",
      systemId: "saturn",
      console: "Sega Saturn",
      consoleShort: "Saturn",
      year: 1998,
      releaseDate: "1998-04-30",
      dev: "Team Andromeda",
      publisher: "Sega",
      genre: "Role-Playing",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "3h 40m",
      playedMin: 220,
      timesPlayed: 5,
      lastPlayed: "6 days ago",
      lastPlayedTs: 1763760000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#1D1426", c2: "#7C3F58", c3: "#D89A5B", accent: "#F3B678", theme: "desert",
      tagline: "AZEL & THE BLACK DRAGON",
      description: "Soar across ancient ruins with Edge and his morphing dragon across a four-disc positional active-time RPG.",
      pkg: { status: "changed", path: "~/Documents/Roms/saturn/Panzer Dragoon Saga (USA).m3u", size: "1.48 GiB", sha256: "31a8bc11...", layers: [] },
      chd: { applicable: true, status: "uncompressed", rawMb: 2150, chdMb: null },
      states: [
        { slot: 0, label: "Auto-Save", place: "Zoah Holy District", when: "6 days ago", kind: "metroid_3" }
      ],
      cheats: [],
      discs: [
        { num: 1, label: "Disc 1 · Excavation Site", file: "Panzer Dragoon Saga (USA) (Disc 1).cue" },
        { num: 2, label: "Disc 2 · Georgius & Zoah", file: "Panzer Dragoon Saga (USA) (Disc 2).cue" },
        { num: 3, label: "Disc 3 · Uru & Forest", file: "Panzer Dragoon Saga (USA) (Disc 3).cue" },
        { num: 4, label: "Disc 4 · Tower of Sestren", file: "Panzer Dragoon Saga (USA) (Disc 4).cue" }
      ],
      activeDisc: 1,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Video Clip", "Back Cover"]
    },
    {
      id: "mgs",
      title: "Metal Gear Solid",
      sortName: "Metal Gear Solid",
      collectionSortName: "Metal Gear Solid",
      systemId: "psx",
      console: "PlayStation",
      consoleShort: "PS1",
      year: 1998,
      releaseDate: "1998-10-21",
      dev: "KCEJ / Konami",
      publisher: "Konami",
      genre: "Tactical Stealth",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "6h 18m",
      playedMin: 378,
      timesPlayed: 8,
      lastPlayed: "8 days ago",
      lastPlayedTs: 1763590000,
      fav: true,
      hidden: false,
      completed: true,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0D151B", c2: "#2C4858", c3: "#8CA6B2", accent: "#94D2BD", theme: "stealth",
      tagline: "SHADOW MOSES ISLAND",
      description: "Infiltrate Foxhound's Shadow Moses nuclear disposal facility alone as Solid Snake.",
      pkg: { status: "ok", path: "~/Documents/Roms/psx/Metal Gear Solid (USA).m3u", size: "720 MiB", sha256: "8c219a0e...", layers: [] },
      chd: { applicable: true, status: "converted", rawMb: 1180, chdMb: 720 },
      states: [
        { slot: 0, label: "Auto-Save", place: "Tank Hangar B2", when: "8 days ago", kind: "metroid_1" }
      ],
      cheats: [
        { id: "mgs_stealth", desc: "Stealth Camouflage Unlocked", code: "800B7532:0001", on: false }
      ],
      discs: [
        { num: 1, label: "Disc 1 · Shadow Moses Helipad", file: "Metal Gear Solid (USA) (Disc 1).chd" },
        { num: 2, label: "Disc 2 · Blast Furnace & REX", file: "Metal Gear Solid (USA) (Disc 2).chd" }
      ],
      activeDisc: 1,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "ff6",
      title: "Final Fantasy III (VI)",
      sortName: "Final Fantasy III VI",
      collectionSortName: "Final Fantasy 06",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1994,
      releaseDate: "1994-10-11",
      dev: "Square",
      publisher: "Square",
      genre: "Role-Playing",
      players: "1-2",
      rating: "1.0",
      displayRating: "5.0",
      played: "19h 10m",
      playedMin: 1150,
      timesPlayed: 24,
      lastPlayed: "5 days ago",
      lastPlayedTs: 1763850000,
      fav: true,
      hidden: false,
      completed: true,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#18142C", c2: "#8E244D", c3: "#60A5FA", accent: "#C084FC", theme: "steampunk",
      tagline: "WORLD OF BALANCE",
      description: "Lead Terra, Locke, and Celes across the World of Balance and World of Ruin against Kefka's magitek empire.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Final Fantasy III (USA).sfc", size: "3.0 MiB", sha256: "203a0c41...", layers: [
        { id: "ff6_twue", name: "Ted Woolsey Uncensored Edition.ips", type: "IPS", enabled: true, desc: "Restored script & original enemy art" }
      ]},
      chd: null,
      states: [
        { slot: 0, label: "Auto-Save", place: "Opera House Balcony", when: "5 days ago", kind: "chrono_fair" }
      ],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "super_mario_world",
      title: "Super Mario World",
      sortName: "Super Mario World",
      collectionSortName: "Super Mario World",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1990,
      releaseDate: "1991-08-23",
      dev: "Nintendo EAD",
      publisher: "Nintendo",
      genre: "Platformer",
      players: "1-2",
      rating: "0.98",
      displayRating: "4.9",
      played: "7h 30m",
      playedMin: 450,
      timesPlayed: 19,
      lastPlayed: "1 week ago",
      lastPlayedTs: 1763680000,
      fav: true,
      hidden: false,
      completed: true,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0F2F5E", c2: "#E63946", c3: "#F4C430", accent: "#FACC15", theme: "fantasy",
      tagline: "DINOSAUR LAND",
      description: "Ride Yoshi across 96 exits on Dinosaur Land to rescue Princess Toadstool from Bowser's Valley.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Super Mario World (USA).sfc", size: "512 KiB", sha256: "b19ed489...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Star World 4", when: "1 week ago", kind: "metroid_2" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "dkc",
      title: "Donkey Kong Country",
      sortName: "Donkey Kong Country",
      collectionSortName: "Donkey Kong Country",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1994,
      releaseDate: "1994-11-21",
      dev: "Rare",
      publisher: "Nintendo",
      genre: "Platformer",
      players: "1-2",
      rating: "0.96",
      displayRating: "4.8",
      played: "0m",
      playedMin: 0,
      timesPlayed: 0,
      lastPlayed: "Unplayed",
      lastPlayedTs: 1764240000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#122B16", c2: "#6F3F1D", c3: "#EAB308", accent: "#84CC16", theme: "jungle",
      tagline: "KONGO JUNGLE",
      description: "Team up Donkey Kong and Diddy Kong across mine carts, underwater reefs, and snow-swept peaks to reclaim the banana hoard.",
      pkg: { status: "unpackaged", path: "~/Documents/Roms/snes/Donkey Kong Country (USA).sfc", size: "4.0 MiB", sha256: "3c8e4d12...", layers: [] },
      chd: null,
      states: [],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Video Clip"]
    },
    {
      id: "yoshis_island",
      title: "Super Mario World 2: Yoshi's Island",
      sortName: "Super Mario World 2 Yoshis Island",
      collectionSortName: "Yoshis Island",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1995,
      releaseDate: "1995-10-04",
      dev: "Nintendo EAD",
      publisher: "Nintendo",
      genre: "Platformer",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "4h 12m",
      playedMin: 252,
      timesPlayed: 6,
      lastPlayed: "9 days ago",
      lastPlayedTs: 1763500000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#1B3B2B", c2: "#E15B64", c3: "#F7B538", accent: "#7CE89A", theme: "pastel",
      tagline: "SIX WORLDS OF CRAYON",
      description: "SuperFX2 hand-drawn pastel adventure carrying Baby Mario safely through six worlds of Kamek's traps.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Super Mario World 2 - Yoshi's Island (USA).sfc", size: "2.0 MiB", sha256: "7891f2a3...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Touch Fuzzy Get Dizzy", when: "9 days ago", kind: "metroid_2" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "mega_man_x",
      title: "Mega Man X",
      sortName: "Mega Man X",
      collectionSortName: "Mega Man X 01",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1993,
      releaseDate: "1994-01-01",
      dev: "Capcom",
      publisher: "Capcom",
      genre: "Action Platformer",
      players: "1",
      rating: "0.96",
      displayRating: "4.8",
      played: "3h 05m",
      playedMin: 185,
      timesPlayed: 8,
      lastPlayed: "12 days ago",
      lastPlayedTs: 1763250000,
      fav: false,
      hidden: false,
      completed: true,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0E224F", c2: "#1D70D6", c3: "#E63946", accent: "#4CC9F0", theme: "cyber",
      tagline: "MAVERICK HUNTER BASE",
      description: "Hunt eight Maverick Reploids, uncover Dr. Light's armor capsules, and storm Sigma's fortress.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Mega Man X (USA).sfc", size: "1.5 MiB", sha256: "0f88c21e...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Spark Mandrill Stage", when: "12 days ago", kind: "metroid_1" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "earthbound",
      title: "EarthBound",
      sortName: "EarthBound",
      collectionSortName: "EarthBound",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1994,
      releaseDate: "1995-06-05",
      dev: "Ape / HAL Laboratory",
      publisher: "Nintendo",
      genre: "Role-Playing",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "0m",
      playedMin: 0,
      timesPlayed: 0,
      lastPlayed: "Unplayed",
      lastPlayedTs: 1764230000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#2A153B", c2: "#C4343B", c3: "#F5C242", accent: "#F87171", theme: "cosmic",
      tagline: "ONETT TO FOURSIDE",
      description: "Embark across Eagleland with Ness, Paula, Jeff, and Poo to gather the Eight Melodies and defeat Giygas.",
      pkg: { status: "unpackaged", path: "~/Documents/Roms/snes/EarthBound (USA).sfc", size: "3.0 MiB", sha256: "dc9bb451...", layers: [] },
      chd: null,
      states: [],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Manual", "3D Box"]
    },
    {
      id: "star_fox",
      title: "Star Fox",
      sortName: "Star Fox",
      collectionSortName: "Star Fox",
      systemId: "snes",
      console: "Super Nintendo",
      consoleShort: "SNES",
      year: 1993,
      releaseDate: "1993-03-23",
      dev: "Nintendo EAD / Argonaut",
      publisher: "Nintendo",
      genre: "Rail Shooter",
      players: "1",
      rating: "0.94",
      displayRating: "4.7",
      played: "1h 45m",
      playedMin: 105,
      timesPlayed: 4,
      lastPlayed: "10 days ago",
      lastPlayedTs: 1763400000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0B152B", c2: "#223E7A", c3: "#F97316", accent: "#38BDF8", theme: "scifi",
      tagline: "LYLAT SYSTEM PATROL",
      description: "Pilot the Arwing through Corneria, Asteroid Belt, and Venom in SuperFX polygonal 3D.",
      pkg: { status: "ok", path: "~/Documents/Roms/snes/Star Fox (USA).sfc", size: "1.0 MiB", sha256: "7b34210a...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Sector Y Armada", when: "10 days ago", kind: "metroid_4" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Manual"]
    },
    {
      id: "super_mario_bros_3",
      title: "Super Mario Bros. 3",
      sortName: "Super Mario Bros 3",
      collectionSortName: "Super Mario Bros 03",
      systemId: "nes",
      console: "Nintendo Entertainment System",
      consoleShort: "NES",
      year: 1990,
      releaseDate: "1990-02-12",
      dev: "Nintendo R&D4",
      publisher: "Nintendo",
      genre: "Platformer",
      players: "1-2",
      rating: "0.98",
      displayRating: "4.9",
      played: "5h 15m",
      playedMin: 315,
      timesPlayed: 17,
      lastPlayed: "4 days ago",
      lastPlayedTs: 1763950000,
      fav: true,
      hidden: false,
      completed: true,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#122146", c2: "#D93848", c3: "#FACC15", accent: "#F59E0B", theme: "fantasy",
      tagline: "EIGHT KINGDOMS",
      description: "Soar with the Super Leaf and Tanooki Suit across eight Mushroom World airships.",
      pkg: { status: "ok", path: "~/Documents/Roms/nes/Super Mario Bros. 3 (USA).nes", size: "384 KiB", sha256: "a4112b90...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "World 8 Dark Land", when: "4 days ago", kind: "metroid_3" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "metroid_nes",
      title: "Metroid",
      sortName: "Metroid",
      collectionSortName: "Metroid 01",
      systemId: "nes",
      console: "Nintendo Entertainment System",
      consoleShort: "NES",
      year: 1986,
      releaseDate: "1987-08-15",
      dev: "Nintendo R&D1",
      publisher: "Nintendo",
      genre: "Action-Adventure",
      players: "1",
      rating: "0.92",
      displayRating: "4.6",
      played: "1h 50m",
      playedMin: 110,
      timesPlayed: 4,
      lastPlayed: "3 weeks ago",
      lastPlayedTs: 1762500000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0F0C24", c2: "#6D28D9", c3: "#EC4899", accent: "#A78BFA", theme: "scifi",
      tagline: "INFILTRATE TOURIAN",
      description: "Where Samus Aran's mission began — unlock Morph Ball, Ice Beam, and Screw Attack inside Brinstar.",
      pkg: { status: "ok", path: "~/Documents/Roms/nes/Metroid (USA).nes", size: "128 KiB", sha256: "548a2011...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Tourian Entrance", when: "3 weeks ago", kind: "metroid_0" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "links_awakening",
      title: "The Legend of Zelda: Link's Awakening DX",
      sortName: "Legend of Zelda Links Awakening DX",
      collectionSortName: "Zelda 04",
      systemId: "gbc",
      console: "Game Boy Color",
      consoleShort: "GBC",
      year: 1998,
      releaseDate: "1998-12-15",
      dev: "Nintendo EAD",
      publisher: "Nintendo",
      genre: "Action-Adventure",
      players: "1",
      rating: "0.98",
      displayRating: "4.9",
      played: "6h 10m",
      playedMin: 370,
      timesPlayed: 12,
      lastPlayed: "6 days ago",
      lastPlayedTs: 1763770000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "Auto",
      crop: null,
      c1: "#0E2D32", c2: "#2C7A5B", c3: "#F5C242", accent: "#7EE3C2", theme: "fantasy",
      tagline: "KOHOLINT ISLAND",
      description: "Awaken the Wind Fish on Koholint Island across eight dungeons and the full-color Color Dungeon.",
      pkg: { status: "ok", path: "~/Documents/Roms/gbc/Legend of Zelda - Link's Awakening DX (USA).gbc", size: "1.0 MiB", sha256: "9102fb31...", layers: [] },
      chd: null,
      states: [{ slot: 0, label: "Auto-Save", place: "Eagle's Tower", when: "6 days ago", kind: "metroid_2" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "pokemon_red",
      title: "Pokemon Red Version",
      sortName: "Pokemon Red Version",
      collectionSortName: "Pokemon 01",
      systemId: "gb",
      console: "Game Boy",
      consoleShort: "GB",
      year: 1998,
      releaseDate: "1998-09-28",
      dev: "Game Freak",
      publisher: "Nintendo",
      genre: "Role-Playing",
      players: "1-2",
      rating: "0.96",
      displayRating: "4.8",
      played: "12h 05m",
      playedMin: 725,
      timesPlayed: 15,
      lastPlayed: "1 week ago",
      lastPlayedTs: 1763600000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "Auto",
      crop: null,
      c1: "#2A0B14", c2: "#B91C1C", c3: "#FBBF24", accent: "#F87171", theme: "fantasy",
      tagline: "KANTO LEAGUE CHALLENGE",
      description: "Collect all 150 Kanto species, earn eight Gym Badges, and face the Elite Four at Indigo Plateau.",
      pkg: { status: "ok", path: "~/Documents/Roms/gb/Pokemon - Red Version (USA).gb", size: "1.0 MiB", sha256: "3d45c115...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Silph Co. 7F", when: "1 week ago", kind: "metroid_3" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "streets_of_rage_2",
      title: "Streets of Rage 2",
      sortName: "Streets of Rage 2",
      collectionSortName: "Streets of Rage 02",
      systemId: "md",
      console: "Sega Genesis",
      consoleShort: "Genesis",
      year: 1992,
      releaseDate: "1992-12-20",
      dev: "Ancient / Sega",
      publisher: "Sega",
      genre: "Beat 'em Up",
      players: "1-2",
      rating: "0.96",
      displayRating: "4.8",
      played: "2h 50m",
      playedMin: 170,
      timesPlayed: 6,
      lastPlayed: "3 weeks ago",
      lastPlayedTs: 1762400000,
      fav: false,
      hidden: false,
      completed: true,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#180E2E", c2: "#B91C57", c3: "#F97316", accent: "#FB7185", theme: "neon",
      tagline: "WOOD OAK CITY NIGHTS",
      description: "Two-player co-op brawler through eight neon stages backed by Yuzo Koshiro's YM2612 soundtrack.",
      pkg: { status: "ok", path: "~/Documents/Roms/md/Streets of Rage 2 (USA).md", size: "2.0 MiB", sha256: "e71c3a8b...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Stage 4 Amusement Park", when: "3 weeks ago", kind: "metroid_0" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "phantasy_star",
      title: "Phantasy Star",
      sortName: "Phantasy Star",
      collectionSortName: "Phantasy Star 01",
      systemId: "sms",
      console: "Sega Master System",
      consoleShort: "SMS",
      year: 1987,
      releaseDate: "1988-11-01",
      dev: "Sega CS2",
      publisher: "Sega",
      genre: "Role-Playing",
      players: "1",
      rating: "0.94",
      displayRating: "4.7",
      played: "3h 25m",
      playedMin: 205,
      timesPlayed: 5,
      lastPlayed: "2 weeks ago",
      lastPlayedTs: 1762900000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0C2135", c2: "#225D78", c3: "#38E2B0", accent: "#4FA87A", theme: "scifi",
      tagline: "ALGOL STAR SYSTEM",
      description: "Alis Landale traverses Palma, Motavia, and Dezoris with smooth first-person 3D dungeons.",
      pkg: { status: "ok", path: "~/Documents/Roms/sms/Phantasy Star (USA).sms", size: "512 KiB", sha256: "0042f92c...", layers: [] },
      chd: null,
      states: [{ slot: 1, label: "Slot 1", place: "Camineet Spaceport", when: "2 weeks ago", kind: "metroid_4" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Video Clip", "Back Cover"]
    },
    {
      id: "gran_turismo_3",
      title: "Gran Turismo 3: A-Spec",
      sortName: "Gran Turismo 3 A-Spec",
      collectionSortName: "Gran Turismo 03",
      systemId: "ps2",
      console: "PlayStation 2",
      consoleShort: "PS2",
      year: 2001,
      releaseDate: "2001-07-10",
      dev: "Polyphony Digital",
      publisher: "Sony Computer Entertainment",
      genre: "Racing",
      players: "1-2",
      rating: "0.96",
      displayRating: "4.8",
      played: "7h 05m",
      playedMin: 425,
      timesPlayed: 10,
      lastPlayed: "5 days ago",
      lastPlayedTs: 1763840000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#0C152B", c2: "#1D4ED8", c3: "#E11D48", accent: "#60A5FA", theme: "racing",
      tagline: "THE REAL DRIVING SIMULATOR",
      description: "Master license tests and endurance circuits across Tokyo R246, Trial Mountain, and Laguna Seca.",
      pkg: { status: "ok", path: "~/Documents/Roms/ps2/Gran Turismo 3 - A-Spec (USA).chd", size: "2.41 GiB", sha256: "8845ad7f...", layers: [] },
      chd: { applicable: true, status: "verified", rawMb: 4120, chdMb: 2468 },
      states: [{ slot: 0, label: "Auto-Save", place: "GT World Championship", when: "5 days ago", kind: "metroid_1" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "jet_set_radio",
      title: "Jet Set Radio",
      sortName: "Jet Set Radio",
      collectionSortName: "Jet Set Radio",
      systemId: "dreamcast",
      console: "Sega Dreamcast",
      consoleShort: "Dreamcast",
      year: 2000,
      releaseDate: "2000-10-31",
      dev: "Smilebit / Sega",
      publisher: "Sega",
      genre: "Action",
      players: "1",
      rating: "0.96",
      displayRating: "4.8",
      played: "2h 40m",
      playedMin: 160,
      timesPlayed: 5,
      lastPlayed: "1 week ago",
      lastPlayedTs: 1763620000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: false,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#1D1B10", c2: "#D97706", c3: "#84CC16", accent: "#FACC15", theme: "neon",
      tagline: "TOKYO-TO UNDERGROUND",
      description: "Grind Shibuya-cho rails, tag turf with the GG's, and outskate Captain Onishima in crisp cel-shaded style.",
      pkg: { status: "unpackaged", path: "~/Documents/Roms/dreamcast/Jet Set Radio (USA).gdi", size: "1.12 GiB", sha256: "418ec104...", layers: [] },
      chd: { applicable: true, status: "uncompressed", rawMb: 1146, chdMb: null },
      states: [{ slot: 1, label: "Slot 1", place: "Benten-cho Night", when: "1 week ago", kind: "chrono_fair" }],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Manual"]
    },
    {
      id: "sonic_cd",
      title: "Sonic CD",
      sortName: "Sonic CD",
      collectionSortName: "Sonic CD",
      systemId: "mcd",
      console: "Sega CD",
      consoleShort: "Sega CD",
      year: 1993,
      releaseDate: "1993-11-23",
      dev: "Sonic Team",
      publisher: "Sega",
      genre: "Platformer",
      players: "1",
      rating: "0.96",
      displayRating: "4.8",
      played: "1h 55m",
      playedMin: 115,
      timesPlayed: 4,
      lastPlayed: "2 weeks ago",
      lastPlayedTs: 1763050000,
      fav: true,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#111A3D", c2: "#2563EB", c3: "#EC4899", accent: "#38BDF8", theme: "speed",
      tagline: "LITTLE PLANET TIME WARP",
      description: "Travel between Past, Present, Good Future, and Bad Future across Little Planet's zones.",
      pkg: { status: "ok", path: "~/Documents/Roms/mcd/Sonic CD (USA).chd", size: "412 MiB", sha256: "c52e418a...", layers: [] },
      chd: { applicable: true, status: "verified", rawMb: 618, chdMb: 412 },
      states: [],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: []
    },
    {
      id: "knuckles_chaotix",
      title: "Knuckles' Chaotix",
      sortName: "Knuckles Chaotix",
      collectionSortName: "Knuckles Chaotix",
      systemId: "32x",
      console: "Sega 32X",
      consoleShort: "32X",
      year: 1995,
      releaseDate: "1995-04-20",
      dev: "Sega",
      publisher: "Sega",
      genre: "Platformer",
      players: "1-2",
      rating: "0.86",
      displayRating: "4.3",
      played: "45m",
      playedMin: 45,
      timesPlayed: 2,
      lastPlayed: "3 weeks ago",
      lastPlayedTs: 1762300000,
      fav: false,
      hidden: true,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#2A0A1E", c2: "#DC2626", c3: "#FACC15", accent: "#F87171", theme: "neon",
      tagline: "NEWTRONIC HIGH ZONE",
      description: "Elastic ring-tether partner platforming on Carnival Island with Knuckles, Vector, and Espio.",
      pkg: { status: "ok", path: "~/Documents/Roms/32x/Knuckles' Chaotix (USA).32x", size: "3.0 MiB", sha256: "9d211f7c...", layers: [] },
      chd: null,
      states: [],
      cheats: [],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Fan Art", "Manual"]
    },
    {
      id: "girls_garden",
      title: "Girl's Garden",
      sortName: "Girls Garden",
      collectionSortName: "Girls Garden",
      systemId: "sg1000",
      console: "Sega SG-1000",
      consoleShort: "SG-1000",
      year: 1984,
      releaseDate: "1984-12-01",
      dev: "Sega",
      publisher: "Sega",
      genre: "Action",
      players: "1",
      rating: "0.84",
      displayRating: "4.2",
      played: "Unplayed",
      playedMin: 0,
      timesPlayed: 0,
      lastPlayed: "Never",
      lastPlayedTs: 1761500000,
      fav: false,
      hidden: false,
      completed: false,
      kidgame: true,
      broken: false,
      nogamecount: false,
      nomultiscrape: false,
      hidemetadata: false,
      coreOverride: null,
      profileOverride: null,
      standard: "NTSC",
      crop: null,
      c1: "#2B1136", c2: "#EC4899", c3: "#FDE047", accent: "#F9A8D4", theme: "arcade",
      tagline: "HONEYBEE GARDEN LABYRINTH",
      description: "Gather blooming flowers before bears and bees trap Papri across SG-1000 maze stages — Yuji Naka's debut Sega title.",
      pkg: { status: "unpackaged", path: "~/Documents/Roms/sg1000/Girl's Garden (Japan).sg", size: "32 KiB", sha256: "6c90e4b2...", layers: [] },
      chd: null,
      states: [],
      cheats: [
        { id: "gg_inf_lives", desc: "Infinite Lives", code: "00C018:03", codec: "sms.par", effect: "RAM Write", source: "Database", on: false, notes: "Keeps Papri at 3 lives continuously." }
      ],
      discs: null,
      coverInUse: "Scraped Box Cover",
      scrapeMissing: ["Manual", "Video Clip"]
    }
  ];

  // Attach real scraped media + rich ground-truth metadata (CRC32, package mode/isolation, 3-way CHD, cheat codecs, findings)
  const EXTRA_META = {
    chrono_trigger: {
      crc32: "2D206BF7", pkgMode: "linked", identity: "patched", migrated: true,
      cheats: [
        { id: "ct_all_tech", desc: "Fast Tech Points (2x)", code: "C289A1:EA", codec: "snes.gg", effect: "ROM Patch", source: "Database", on: false, notes: "Doubles TP awards after combat." },
        { id: "ct_max_gil", desc: "999,999 Gold", code: "7E2C50:3F420F", codec: "snes.par", effect: "RAM Write", source: "Database", on: false, notWith: ["ct_zero_shop"], notes: "Locks party Gold at maximum." },
        { id: "ct_zero_shop", desc: "Free Shop Purchases", code: "7E2C50:000000", codec: "snes.par", effect: "RAM Write", source: "Custom", on: false, notWith: ["ct_max_gil"], notes: "Custom test code demonstrating mutual-exclusion checks." }
      ]
    },
    super_metroid: {
      crc32: "D63ED5F8", pkgMode: "self-contained", identity: "original", migrated: true,
      cheats: [
        { id: "sm_inf_energy", desc: "Infinite Energy Tanks", code: "7E09C2:E703", codec: "snes.par", effect: "RAM Write", source: "Database", on: false, notWith: ["sm_low_pct"], notes: "Locks Samus reserve/suit energy." },
        { id: "sm_inf_missiles", desc: "Infinite Missiles & Super Missiles", code: "7E09C6:E703", codec: "snes.par", effect: "RAM Write", source: "Database", on: true, notes: "Live Pause Menu sync demo." },
        { id: "sm_moon_jump", desc: "High Jump Gravity Assist", code: "DD8F-6D64", codec: "snes.gg", effect: "ROM Patch", source: "Database", on: false, notes: "ROM patch active on next launch." },
        { id: "sm_low_pct", desc: "Low-% Challenge (1 Energy)", code: "7E09C2:0100", codec: "snes.par", effect: "RAM Write", source: "Custom", on: false, notWith: ["sm_inf_energy"], notes: "Conflicts with Infinite Energy Tanks." }
      ]
    },
    ff6: { crc32: "A27F1C72", pkgMode: "linked", identity: "patched", migrated: false },
    ff7: { crc32: "81C904B1", pkgMode: "linked", sourceFormat: "M3U / CUE+BIN", m3uProtected: true, libraryFinding: null },
    castlevania_sotn: { crc32: "1B3F9E22", pkgMode: "self-contained", migrated: true },
    mgs: { crc32: "4E1190AC", pkgMode: "linked", m3uProtected: true, sourceFormat: "M3U / CHD" },
    panzer_dragoon_saga: { crc32: "90B214DD", pkgMode: "linked", m3uProtected: true, sourceFormat: "M3U / CUE+BIN" },
    super_mario_bros_3: { crc32: "A0419B30", pkgMode: "linked", libraryFinding: "same_dump" },
    metroid_nes: { crc32: "77C8A214", pkgMode: "linked", libraryFinding: "same_game" },
    earthbound: { crc32: "DC9BB451", pkgMode: "loose", libraryFinding: "broken_sheet" },
    dkc: { crc32: "3C8E4D12", pkgMode: "loose" },
    jet_set_radio: { crc32: "418EC104", pkgMode: "loose", sourceFormat: "GDI" },
    gran_turismo_3: {
      crc32: "78921AEF", pkgMode: "linked", sourceFormat: "ISO (DVD)",
      cheats: [
        { id: "gt3_credits", desc: "99,999,999 Credits", code: "patch=1,EE,20A1B400,word,05F5E0FF", codec: "ps2.pnach", effect: "PNACH [Planned]", source: "Database", on: false, notes: "CheatDevicePS2 / emusen-cheats planned PNACH support." },
        { id: "gt3_noskid", desc: "Gold License Timer Freeze", code: "patch=1,EE,20341C88,word,00000000", codec: "ps2.pnach", effect: "PNACH [Planned]", source: "Database", on: false, notes: "Planned PS2 PNACH patch." }
      ]
    },
    knuckles_chaotix: { crc32: "9D211F7C", pkgMode: "linked", libraryFinding: "hidden" }
  };

  function synthCrc(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).toUpperCase().padStart(8, "0");
  }

  const USE_SYNTHETIC_MEDIA = (() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      return sp.get("synthetic") === "1" || window.location.hostname.endsWith("github.io");
    } catch (_) {
      return false;
    }
  })();

  GAMES.forEach(g => {
    const rm = REAL_MEDIA_BY_ID[g.id];
    g.realMedia = (rm && !USE_SYNTHETIC_MEDIA) ? realMediaMap(rm.slug) : null;
    const ext = EXTRA_META[g.id] || {};
    const sysObj = SYSTEMS.find(s => s.id === g.systemId);
    g.crc32 = ext.crc32 || synthCrc(g.id + ":" + g.systemId);
    g.sha1 = ((g.pkg && g.pkg.sha256) ? g.pkg.sha256.replace("...", "") : g.crc32.toLowerCase()) + "a9c24081e7f1b03c";
    g.controllerIcon = g.controllerIcon || (sysObj ? sysObj.name : "Generic Gamepad");
    if (g.discs && g.activeDisc === undefined) g.activeDisc = 0;
    if (!g.pkg) g.pkg = { status: "unpackaged", path: `~/Documents/Roms/${g.systemId}/${g.title}.rom`, size: "1.0 MiB", sha256: g.sha1, layers: [] };
    g.pkg.mode = ext.pkgMode || (g.pkg.status === "unpackaged" ? "loose" : "linked");
    g.pkg.identity = ext.identity || "original";
    g.pkg.migrated = !!ext.migrated;
    g.pkg.zipped = !!ext.zipped;
    g.pkg.baseCrc32 = g.crc32;
    g.pkg.baseSha1 = g.sha1;
    g.pkg.layers = (g.pkg.layers || []).map((l, idx) => ({
      id: l.id,
      name: l.name,
      format: l.format || l.type || "BPS",
      type: l.type || l.format || "BPS",
      sourceCrc32: l.sourceCrc32 || g.crc32,
      targetCrc32: l.targetCrc32 || synthCrc(l.id + g.crc32),
      crcMatch: l.crcMatch !== undefined ? l.crcMatch : true,
      muted: l.muted !== undefined ? l.muted : (l.enabled === false),
      enabled: l.enabled !== undefined ? l.enabled : true,
      desc: l.desc || "",
      notes: l.notes || ""
    }));
    const activeLayers = g.pkg.layers;
    g.pkg.patchedCrc32 = activeLayers.length ? synthCrc(g.crc32 + activeLayers.map(x => x.id).join("+")) : g.crc32;
    g.pkg.saveIsolation = activeLayers.length ? `${g.title.replace(/[:/]/g, "")}.patched-${g.pkg.patchedCrc32.toLowerCase()}.srm` : null;

    if (g.chd && g.chd.applicable) {
      g.chd.sourceFormat = ext.sourceFormat || (g.pkg.path.endsWith(".gdi") ? "GDI" : g.pkg.path.endsWith(".m3u") ? "M3U / CUE+BIN" : "CUE / BIN");
      g.chd.m3uProtected = !!ext.m3uProtected || g.pkg.path.endsWith(".m3u");
      g.chd.codec = g.chd.codec || "Best";
      g.chd.verify3Way = g.chd.status === "verified" || g.chd.status === "converted"
        ? { chdman: true, toc: true, sectorSha1: true }
        : { chdman: false, toc: false, sectorSha1: false };
    }

    if (ext.cheats) g.cheats = ext.cheats;
    const defaultCodec = (sysObj && sysObj.cheatsCodecs && sysObj.cheatsCodecs[0]) || "snes.par";
    g.cheats = (g.cheats || []).map(ch => ({
      id: ch.id,
      desc: ch.desc,
      code: ch.code,
      codec: ch.codec || defaultCodec,
      effect: ch.effect || (ch.codec && ch.codec.endsWith(".gg") ? "ROM Patch" : "RAM Write"),
      source: ch.source || "Database",
      on: !!ch.on,
      notWith: ch.notWith || [],
      notes: ch.notes || ""
    }));

    g.libraryFinding = ext.libraryFinding !== undefined ? ext.libraryFinding : (g.hidden ? "hidden" : null);
  });

  // 17 Editable Metadata Fields (ES-DE gamelist fields in Edit Details)
  const EDIT_FIELDS = [
    { key: "name", label: "Title", type: "text" },
    { key: "sortName", label: "Sort Title", type: "text" },
    { key: "collectionSortName", label: "Collection Sort", type: "text" },
    { key: "description", label: "Description", type: "text" },
    { key: "displayRating", label: "Rating (0-5)", type: "text" },
    { key: "releaseDate", label: "Release Date", type: "text" },
    { key: "dev", label: "Developer", type: "text" },
    { key: "publisher", label: "Publisher", type: "text" },
    { key: "genre", label: "Genre", type: "text" },
    { key: "players", label: "Players", type: "text" },
    { key: "completed", label: "Completed", type: "bool" },
    { key: "kidgame", label: "Kid Friendly", type: "bool" },
    { key: "hidden", label: "Hidden from Library", type: "bool" },
    { key: "broken", label: "Marked Unplayable", type: "bool" },
    { key: "nogamecount", label: "Exclude Play Count", type: "bool" },
    { key: "nomultiscrape", label: "Skip Batch Scrape", type: "bool" },
    { key: "hidemetadata", label: "Hide Metadata", type: "bool" }
  ];

  // All 11 Scraped Media Kinds (Platform/scrape/src/kinds.rs:51)
  const MEDIA_KINDS = [
    { key: "cover", label: "Cover Art", scrapeKey: "ScrapeCovers", res: "680 × 940" },
    { key: "backcover", label: "Back Cover", scrapeKey: "ScrapeBackCovers", res: "680 × 940" },
    { key: "box3d", label: "3D Box", scrapeKey: "Scrape3DBoxes", res: "640 × 820" },
    { key: "marquee", label: "Clear Logo", scrapeKey: "ScrapeMarquees", res: "800 × 280" },
    { key: "screenshot", label: "Screenshot", scrapeKey: "ScrapeScreenshots", res: "512 × 448" },
    { key: "titlescreen", label: "Title Screen", scrapeKey: "ScrapeTitleScreens", res: "512 × 448" },
    { key: "miximage", label: "Miximage", scrapeKey: "ScrapeMiximages", res: "960 × 720" },
    { key: "physical", label: "Physical Media", scrapeKey: "ScrapePhysicalMedia", res: "512 × 512" },
    { key: "fanart", label: "Fan Art", scrapeKey: "ScrapeFanArt", res: "1920 × 1080" },
    { key: "video", label: "Video Clip", scrapeKey: "ScrapeVideos", res: "640 × 360 · 42s" },
    { key: "manual", label: "PDF Manual", scrapeKey: "ScrapeManuals", res: "44 Pages" }
  ];

  // ALL 65 frontend_settings.json keys + 14 NOT_ROWS
  // Hidden-by-ruling flags are preserved in schema metadata and omitted from active UI per R-20261112-12/13/14.
  const DEFAULT_SETTINGS = {
    // Controllers (10)
    "Rumble": true,
    "SwapPadButtons": false,
    "GuideChords": "Auto",
    "ControllerType": "Automatic",
    "FirstControllerOnly": false,
    "ControllerNotifications": true,
    "OnScreenKeyboard": "Automatic", // hidden R-20261112-13
    "AnalogStickAsDpad": true,
    "StickDeadzone": "0.5",
    "MirrorPlayer1ToPlayer2": false,
    // Players (3)
    "KeyboardPlayer": "1",
    "ClaimPlayersByPress": true, // hidden R-20261112-14
    "ExternalControllerFirst": true, // hidden R-20261112-14
    // Display (9)
    "TextSize": "default",
    "HomeArt": true,
    "ReducedMotion": "off",
    "StartupSplash": true,
    "Appearance": "dark",
    "PlayVideos": true,
    "ShowStatusBar": true,
    "ShowStatusText": true,
    "ShowFpsBar": true,
    // Sound (4)
    "Volume": "1",
    "NavigationSounds": true,
    "BigPictureInterface.NavigationVolume": "60",
    "SoundOutputDevice": "System default",
    // Media viewer (6)
    "BigPictureInterface.MediaViewerHelpPrompts": "top",
    "BigPictureInterface.MediaViewerShowTypes": false,
    "BigPictureInterface.MediaViewerKeepVideoRunning": true,
    "BigPictureInterface.MediaViewerStretchVideos": false,
    "BigPictureInterface.MediaViewerVideoBlur": false,
    "BigPictureInterface.MediaViewerVideoAudio": true,
    // Library (1)
    "ShowHiddenGames": "false",
    // Scraping (18)
    "Scraping": true,
    "ScrapeRegion": "auto",
    "ScrapeRegionFallback": true,
    "ScrapeLanguage": "en",
    "ScrapeGameNames": false,
    "ScrapeRefresh": false,
    "OpenEmuFallback": true,
    "ScrapeCovers": true,
    "ScrapeScreenshots": true,
    "ScrapeMarquees": true,
    "ScrapeMiximages": true,
    "ScrapeTitleScreens": true,
    "ScrapeBackCovers": true,
    "ScrapePhysicalMedia": true,
    "ScrapeFanArt": true,
    "ScrapeManuals": false,
    "ScrapeVideos": false,
    "Scrape3DBoxes": true,
    // Collections (7)
    "BigPictureCollections.GroupCustomCollections": "unthemed",
    "BigPictureCollections.FavoritesFirst": true,
    "BigPictureCollections.FavoritesFirstCustom": false,
    "BigPictureCollections.StarsCustom": false,
    "BigPictureCollections.DefaultSortOrder": "name, ascending",
    "BigPictureCollections.FoldersOnTop": true,
    "BigPictureCollections.RandomEntryButton": "games",
    // EmuSen (2)
    "BigScreen": "false",
    "PauseInBackground": true,
    // Saves and states (2)
    "ResumeOnLaunch": "Ask",
    "MaxPlayTimeTracking": "8",
    // GraphicsConfig (1) + GraphicsConfig.Consoles (2) => 65 total!
    "GraphicsConfig.SyncToDisplay": true,
    "GraphicsConfig.Consoles.PictureShape": "tv",
    "GraphicsConfig.Consoles.Overscan": "off",

    // 14 NOT_ROWS owned outside frontend_settings.json (settings_rows.rs)
    "AppSettings.RomDirectory": "~/Documents/Roms",
    "AppSettings.ArtworkDirectory": "",
    "AppSettings.EsdeMediaDirectory": "~/.emulationstation/downloaded_media",
    "AppSettings.BigPictureTheme": "",
    "AppSettings.FirmwareDirectory": "",
    "AppSettings.EmuSenTheme": "Eclipse 2.0",
    "AppSettings.EmuSenSplash": "Eclipse",
    "AppSettings.CollectionPins": ["Favorites", "Weekend RPGs"],
    "ScreenFilter": "Balanced",
    "ShaderParameters": {
      signal: "RGB", standard: "NTSC", curvature: 18, level: "Bright", mask: "Grille",
      maskDepth: 62, glare: 8, displayNits: 400, tubeNits: 220, gamma: 2.4,
      scanlines: 68, bloom: 24, persistence: 14, convergence: 12,
      beamMin: 45, beamMax: 90, focus: 82, halation: 20, shadowMaskPitch: 2.0,
      cornerRadius: 4, vignette: 16, saturation: 100, warmth: 6500, blackLevel: 0,
      chromaBandwidth: 80, lumaSharpness: 65, dotCrawl: 0, lcdPreset: "Classic Olive"
    },
    "CropLeft": 0,
    "CropRight": 0,
    "CropTop": 0,
    "CropBottom": 0
  };

  // Choice options for every choice setting (clean COPY-AUDIT.md labels)
  const SETTING_DEFS = {
    "Rumble": { label: "Controller Vibration", kind: "switch", hint: "Enable force-feedback rumble when supported by the game.", applies: "immediate" },
    "SwapPadButtons": { label: "Swap A/B and X/Y in Menus", kind: "switch", hint: "Swap confirm/back actions in Big Picture menus (Nintendo layout). In-game controls stay unchanged.", applies: "immediate" },
    "GuideChords": { label: "Guide Button Chords", kind: "choice", choices: ["Auto", "On", "Off"], labels: ["Auto", "On", "Off"], hint: "Hold Guide with Up to save, Down to load, or R1 for a screenshot. Auto avoids clashes in SteamOS.", applies: "immediate" },
    "ControllerType": { label: "Button Prompt Style", kind: "choice", choices: ["Automatic", "Xbox", "PlayStation", "Nintendo", "Generic"], labels: ["Automatic", "Xbox", "PlayStation", "Nintendo", "Generic"], hint: "Choose which button glyphs appear in the footer and prompts.", applies: "immediate", preview: "buttons" },
    "FirstControllerOnly": { label: "Player 1 Menu Control Only", kind: "switch", hint: "Restrict menu navigation to Player 1's controller.", applies: "immediate" },
    "ControllerNotifications": { label: "Controller Connection Notices", kind: "switch", hint: "Show a top banner when a controller connects or disconnects.", applies: "immediate" },
    "OnScreenKeyboard": { label: "On-Screen Keyboard", kind: "choice", choices: ["Automatic", "Steam", "EmuSen"], labels: ["Automatic", "Steam", "EmuSen"], hint: "Hidden by R-20261112-13.", hiddenByRuling: "R-20261112-13" },
    "AnalogStickAsDpad": { label: "Left Stick as D-Pad", kind: "switch", hint: "Map the left analog stick to D-Pad directions on classic systems without analog sticks.", applies: "immediate" },
    "StickDeadzone": { label: "Analog Stick Deadzone", kind: "choice", choices: ["0.05","0.1","0.15","0.2","0.25","0.3","0.35","0.4","0.45","0.5","0.55","0.6","0.65","0.7","0.75","0.8","0.85","0.9","0.95"], labels: ["5%","10%","15%","20%","25%","30%","35%","40%","45%","50%","55%","60%","65%","70%","75%","80%","85%","90%","95%"], hint: "Minimum stick travel required before registering input. Raise if a stick drifts.", applies: "immediate", preview: "meter" },
    "MirrorPlayer1ToPlayer2": { label: "Mirror Player 1 to Player 2", kind: "switch", hint: "Send Player 1 input to both controller ports for alternating 2-player classics.", applies: "immediate" },
    "KeyboardPlayer": { label: "Keyboard Player Slot", kind: "choice", choices: ["1","2","3","4","5","6","7","8"], labels: ["Player 1","Player 2","Player 3","Player 4","Player 5","Player 6","Player 7","Player 8"], hint: "Select which player port receives keyboard input alongside its controller.", applies: "immediate" },
    "ClaimPlayersByPress": { label: "First Pressed Is Player 1", kind: "switch", hint: "Hidden by R-20261112-14.", hiddenByRuling: "R-20261112-14" },
    "ExternalControllerFirst": { label: "External Controller First", kind: "switch", hint: "Hidden by R-20261112-14.", hiddenByRuling: "R-20261112-14" },

    "GraphicsConfig.Consoles.PictureShape": { label: "Aspect Ratio / Picture Shape", kind: "choice", choices: ["tv", "square"], labels: ["TV Shape (4:3)", "Square Pixels"], hint: "Use original console television aspect ratio or scale to square pixels.", applies: "immediate" },
    "ScreenFilter": { label: "CRT Shader Preset", kind: "choice", choices: ["Performance", "Balanced", "Accurate", "Off"], labels: ["Fast", "Balanced", "Accurate", "Off"], hint: "Default CRT display shader for home consoles.", applies: "immediate", preview: "picture" },
    "GraphicsConfig.Consoles.Overscan": { label: "Overscan Crop", kind: "choice", choices: ["off", "tv", "custom"], labels: ["Whole Picture", "TV Overscan", "Custom Crop"], hint: "Trim analog television edge noise or keep the full frame.", applies: "immediate" },
    "TextSize": { label: "Interface Text Size", kind: "choice", choices: ["default", "large", "larger"], labels: ["Default", "Large", "Larger"], hint: "Scale text and card proportions for 10-foot TV or handheld legibility.", applies: "immediate", preview: "sizes" },
    "ReducedMotion": { label: "Reduced Motion", kind: "choice", choices: ["system", "on", "off"], labels: ["System", "On", "Off"], hint: "Use instant transitions instead of sliding and orbital animations.", applies: "immediate" },
    "StartupSplash": { label: "Startup Splash Animation", kind: "switch", hint: "Play the Eclipse startup animation when launching Big Picture (any button skips).", applies: "next-launch" },
    "Appearance": { label: "Theme Appearance", kind: "choice", choices: ["dark", "light", "system"], labels: ["Night (Dark)", "Dawn/Dusk (Light)", "System"], hint: "Choose between Eclipse Night (Dark), Dawn/Dusk (Light), or your desktop preference.", applies: "immediate", preview: "variants" },
    "PlayVideos": { label: "Autoplay Video Previews", kind: "switch", hint: "Autoplay scraped video previews after focusing a game.", applies: "immediate" },
    "GraphicsConfig.SyncToDisplay": { label: "Smooth Display Sync", kind: "switch", hint: "Sync emulation rate to display refresh when within 1%, resampling audio smoothly.", applies: "immediate" },
    "ShowStatusBar": { label: "Show Window Status Bar", kind: "switch", hint: "Show the status bar along the bottom edge during desktop play.", applies: "immediate" },
    "ShowStatusText": { label: "On-Screen Status Messages", kind: "switch", hint: "Display save confirmations and pause notices at the bottom left during play.", applies: "immediate" },
    "ShowFpsBar": { label: "Frame Rate Overlay (FPS)", kind: "switch", hint: "Display live frames-per-second telemetry while a game runs.", applies: "immediate" },

    "Volume": { label: "Game Audio Volume", kind: "choice", choices: ["0","0.05","0.1","0.15","0.2","0.25","0.3","0.35","0.4","0.45","0.5","0.55","0.6","0.65","0.7","0.75","0.8","0.85","0.9","0.95","1"], labels: ["0%","5%","10%","15%","20%","25%","30%","35%","40%","45%","50%","55%","60%","65%","70%","75%","80%","85%","90%","95%","100%"], hint: "Master game audio volume.", applies: "immediate", preview: "meter" },
    "NavigationSounds": { label: "Menu Navigation Sounds", kind: "switch", hint: "Play subtle focus and selection audio cues in Big Picture menus.", applies: "immediate" },
    "BigPictureInterface.NavigationVolume": { label: "Navigation Sound Volume", kind: "choice", choices: ["0","5","10","15","20","25","30","35","40","45","50","55","60","65","70","75","80","85","90","95","100"], labels: ["0%","5%","10%","15%","20%","25%","30%","35%","40%","45%","50%","55%","60%","65%","70%","75%","80%","85%","90%","95%","100%"], hint: "UI navigation and selection sound volume, independent of game audio.", applies: "immediate", preview: "meter" },
    "SoundOutputDevice": { label: "Audio Output Device", kind: "door", choices: ["System default", "Legion Go S Speakers (ALC287)", "HDMI / DisplayPort Audio (RX 6800)", "USB-C DAC Headphones"], hint: "Choose which system audio sink plays game and menu audio.", applies: "immediate" },

    "ShowHiddenGames": { label: "Hidden Games Visibility", kind: "choice", choices: ["false", "true"], labels: ["Hidden", "Listed"], hint: "Temporarily reveal hidden games so you can inspect or unhide them.", applies: "immediate" },
    "Scraping": { label: "Use ScreenScraper", kind: "switch", hint: "Download verified box art, descriptions, and videos from ScreenScraper.", applies: "immediate" },
    "ScrapeRegion": { label: "Preferred Region", kind: "choice", choices: ["auto","wor","us","eu","jp","uk","fr","de","sp","it","au","kr","br"], labels: ["Auto (Filename)", "World", "USA", "Europe", "Japan", "United Kingdom", "France", "Germany", "Spain", "Italy", "Australia", "Korea", "Brazil"], hint: "Regional artwork and title preference when scraping metadata.", applies: "immediate" },
    "ScrapeRegionFallback": { label: "Fallback to Other Regions", kind: "switch", hint: "Fallback priority: World, USA, Europe, Japan, then any match.", applies: "immediate" },
    "ScrapeLanguage": { label: "Metadata Language", kind: "choice", choices: ["en","fr","de","es","it","pt","ja","nl"], labels: ["English","French","German","Spanish","Italian","Portuguese","Japanese","Dutch"], hint: "Preferred language for game descriptions and genres.", applies: "immediate" },
    "ScrapeGameNames": { label: "Use ScreenScraper Titles", kind: "switch", hint: "Replace ROM filename titles with official ScreenScraper catalog titles.", applies: "immediate" },
    "ScrapeRefresh": { label: "Overwrite Existing Media", kind: "switch", hint: "Re-download artwork and metadata for games that already have local files.", applies: "immediate" },
    "OpenEmuFallback": { label: "OpenVGDB & Libretro Fallback", kind: "switch", hint: "Query OpenVGDB and Libretro thumbnails if ScreenScraper returns no match.", applies: "immediate" },

    "ScrapeCovers": { label: "Box Covers", kind: "switch", hint: "Download front 2D box art." },
    "ScrapeScreenshots": { label: "Screenshots", kind: "switch", hint: "Download in-game gameplay screenshots." },
    "ScrapeMarquees": { label: "Clear Logos", kind: "switch", hint: "Download transparent game wordmarks." },
    "ScrapeMiximages": { label: "Miximages", kind: "switch", hint: "Download composite box + screenshot artwork." },
    "ScrapeTitleScreens": { label: "Title Screens", kind: "switch", hint: "Download title screen captures." },
    "ScrapeBackCovers": { label: "Back Covers", kind: "switch", hint: "Download rear box packaging." },
    "ScrapePhysicalMedia": { label: "Physical Media", kind: "switch", hint: "Download cartridge and optical disc scans." },
    "ScrapeFanArt": { label: "Fan Art", kind: "switch", hint: "Download widescreen hero backdrops." },
    "Scrape3DBoxes": { label: "3D Boxes", kind: "switch", hint: "Download angled 3D packaging renders." },
    "ScrapeManuals": { label: "PDF Manuals", kind: "switch", hint: "Download digitized instruction booklets." },
    "ScrapeVideos": { label: "Video Clips", kind: "switch", hint: "Download short gameplay preview MP4 clips." },

    "BigPictureCollections.GroupCustomCollections": { label: "Group Custom Collections", kind: "choice", choices: ["unthemed","always","never"], labels: ["Unthemed Only", "Always", "Never"], hint: "Keep user-created lists grouped inside Collections when an external theme omits them.", applies: "immediate" },
    "BigPictureCollections.FavoritesFirst": { label: "Favorites at Top of Lists", kind: "switch", hint: "Pin favorited games before other titles in library views.", applies: "immediate" },
    "BigPictureCollections.FavoritesFirstCustom": { label: "Favorites First in Custom Lists", kind: "switch", hint: "Also float favorites to the top inside your custom collections.", applies: "immediate" },
    "BigPictureCollections.StarsCustom": { label: "Show Favorite Badges in Lists", kind: "switch", hint: "Show heart badges on favorited titles inside custom collections.", applies: "immediate" },
    "BigPictureCollections.DefaultSortOrder": { label: "Default Sort Order", kind: "choice",
      choices: ["name, ascending","name, descending","rating, ascending","rating, descending","release date, ascending","release date, descending","developer, ascending","developer, descending","publisher, ascending","publisher, descending","genre, ascending","genre, descending","players, ascending","players, descending","last played, ascending","last played, descending","times played, ascending","times played, descending","play time, ascending","play time, descending"],
      labels: ["Name (A-Z)","Name (Z-A)","Rating (Low-High)","Rating (High-Low)","Release Date (Oldest)","Release Date (Newest)","Developer (A-Z)","Developer (Z-A)","Publisher (A-Z)","Publisher (Z-A)","Genre (A-Z)","Genre (Z-A)","Players (Low-High)","Players (High-Low)","Last Played (Oldest)","Last Played (Newest)","Times Played (Fewest)","Times Played (Most)","Play Time (Shortest)","Play Time (Longest)"],
      hint: "Default sorting applied when opening Library or Collections.", applies: "immediate"
    },
    "BigPictureCollections.FoldersOnTop": { label: "Subfolders Above Games", kind: "switch", hint: "List system subfolders ahead of individual ROM entries.", applies: "immediate" },
    "BigPictureCollections.RandomEntryButton": { label: "Thumbstick Click Random Jump", kind: "choice", choices: ["games","gamessystems","disabled"], labels: ["Games Only", "Games & Systems", "Disabled"], hint: "Choose what happens when clicking a thumbstick to jump to a random entry.", applies: "immediate" },

    "BigPictureInterface.MediaViewerHelpPrompts": { label: "Viewer Help Bar Position", kind: "choice", choices: ["top","bottom","disabled"], labels: ["Top", "Bottom", "Hidden"], hint: "Place or hide navigation button hints in Fullscreen Media Viewer.", applies: "immediate" },
    "BigPictureInterface.MediaViewerShowTypes": { label: "Show Media Type Labels", kind: "switch", hint: "Display labels like Box Cover, Screenshot, or Video Clip inside the viewer.", applies: "immediate" },
    "BigPictureInterface.MediaViewerKeepVideoRunning": { label: "Keep Video Running Between Slides", kind: "switch", hint: "Continue playing the game's preview clip in the background while browsing stills.", applies: "immediate" },
    "BigPictureInterface.MediaViewerStretchVideos": { label: "Stretch Videos to Fill Screen", kind: "switch", hint: "Scale preview videos to fill the display instead of preserving native aspect.", applies: "immediate" },
    "BigPictureInterface.MediaViewerVideoBlur": { label: "Soften Video Playback", kind: "switch", hint: "Apply subtle horizontal CRT-style softening to compressed preview clips.", applies: "immediate" },
    "BigPictureInterface.MediaViewerVideoAudio": { label: "Play Audio in Media Viewer", kind: "switch", hint: "Enable preview clip sound automatically when opening fullscreen media.", applies: "immediate" },

    "BigScreen": { label: "Launch Big Picture on Startup", kind: "choice", choices: ["true","false"], labels: ["On Startup", "Desktop First"], hint: "Open straight into full-screen Eclipse Big Picture mode at launch.", applies: "next-launch" },
    "PauseInBackground": { label: "Pause When Window Unfocused", kind: "switch", hint: "Automatically pause emulation if another desktop window takes focus.", applies: "immediate" },
    "ResumeOnLaunch": { label: "Auto-Save Resume Behavior", kind: "choice", choices: ["Ask","Resume","Restart"], labels: ["Ask Each Time", "Always Resume", "Always Restart"], hint: "Choose what happens when launching a game with an existing auto-save.", applies: "immediate" },
    "MaxPlayTimeTracking": { label: "Idle Playtime Session Cap", kind: "choice", choices: ["0","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24"], labels: ["Disabled","1 hour","2 hours","3 hours","4 hours","5 hours","6 hours","7 hours","8 hours","9 hours","10 hours","11 hours","12 hours","13 hours","14 hours","15 hours","16 hours","17 hours","18 hours","19 hours","20 hours","21 hours","22 hours","23 hours","No Limit"], hint: "Ignore idle sessions longer than this limit when calculating total playtime.", applies: "immediate" }
  };

  // Hotkeys (ToggleBigPicture omitted per R-20261112-12)
  const DEFAULT_HOTKEYS = [
    { id: "FastForward", label: "Fast Forward", mode: "Held", key: "Tab", pad: "Guide + R2" },
    { id: "Rewind", label: "Rewind Reel", mode: "Held", key: "Backspace", pad: "Guide + L2" },
    { id: "SaveState", label: "Quick Save State", mode: "Press", key: "F5", pad: "Guide + Up" },
    { id: "LoadState", label: "Quick Load State", mode: "Press", key: "F7", pad: "Guide + Down" },
    { id: "TogglePause", label: "Pause / Resume Menu", mode: "Press", key: "Escape", pad: "Start" },
    { id: "ToggleFullscreen", label: "Toggle Fullscreen", mode: "Press", key: "F11", pad: "Unbound" },
    { id: "ExitToLibrary", label: "Save & Return to Library", mode: "Press", key: "Ctrl+Q", pad: "Unbound" },
    { id: "Screenshot", label: "Capture Screenshot", mode: "Press", key: "F8", pad: "Guide + R1" },
    { id: "FrameAdvance", label: "Frame Advance", mode: "Press", key: "Period", pad: "Unbound" }
  ];

  // All 20 Real Sort Orders (gamelists.rs / frontend_settings.json)
  const SORT_OPTIONS = [
    { id: "last, descending", label: "Last Played (Newest)" },
    { id: "last, ascending", label: "Last Played (Oldest)" },
    { id: "name, ascending", label: "Name (A–Z)" },
    { id: "name, descending", label: "Name (Z–A)" },
    { id: "rating, descending", label: "Rating (High–Low)" },
    { id: "rating, ascending", label: "Rating (Low–High)" },
    { id: "release date, descending", label: "Release Date (Newest)" },
    { id: "release date, ascending", label: "Release Date (Oldest)" },
    { id: "developer, ascending", label: "Developer (A–Z)" },
    { id: "developer, descending", label: "Developer (Z–A)" },
    { id: "publisher, ascending", label: "Publisher (A–Z)" },
    { id: "publisher, descending", label: "Publisher (Z–A)" },
    { id: "genre, ascending", label: "Genre (A–Z)" },
    { id: "genre, descending", label: "Genre (Z–A)" },
    { id: "players, descending", label: "Players (High–Low)" },
    { id: "players, ascending", label: "Players (Low–High)" },
    { id: "times played, descending", label: "Times Played (Most)" },
    { id: "times played, ascending", label: "Times Played (Fewest)" },
    { id: "play time, descending", label: "Play Time (Longest)" },
    { id: "play time, ascending", label: "Play Time (Shortest)" }
  ];

  const CONTROLLER_ICONS = [
    "Default System Pad", "Nintendo Entertainment System", "Super Nintendo", "Nintendo 64 (3-Prong)",
    "Nintendo 64 + Expansion Pak", "Game Boy", "Game Boy Color", "PlayStation Digital",
    "PlayStation DualShock", "PlayStation 2 DualShock 2", "Sega Master System", "Sega SG-1000 Joystick",
    "Sega Genesis (3-Button)", "Sega Genesis (6-Button)", "Sega CD (6-Button)", "Sega 32X (6-Button)",
    "Sega Saturn Control Pad", "Sega Saturn 3D Pad", "Sega Dreamcast + VMU", "Light Gun / Zapper",
    "SNES Mouse", "PS1 Mouse", "Arcade Fightstick", "Twin Stick", "Steering Wheel", "Multitap (4P)"
  ];

  // Exact Controller Schemas across ALL 14 Consoles (+ MD 3/6 & PS1/PS2 Digital/DualShock variants)
  function mkCtrl(id, label, group, canonPad, canonKey, x, y, axisOnly = false) {
    return { id, label, group, canonPad, canonKey, x, y, axisOnly };
  }
  const DPAD_CTRLS = [
    mkCtrl("Up", "D-Pad Up", "D-Pad", "Up", "ArrowUp", 142, 118),
    mkCtrl("Down", "D-Pad Down", "D-Pad", "Down", "ArrowDown", 142, 174),
    mkCtrl("Left", "D-Pad Left", "D-Pad", "Left", "ArrowLeft", 114, 146),
    mkCtrl("Right", "D-Pad Right", "D-Pad", "Right", "ArrowRight", 170, 146)
  ];
  const STICK_L_CTRLS = (cx = 204, cy = 216) => [
    mkCtrl("LeftY-", "Left Stick Up", "Left Analog Stick", "LeftY-", "W", cx, cy - 22, true),
    mkCtrl("LeftY+", "Left Stick Down", "Left Analog Stick", "LeftY+", "S", cx, cy + 22, true),
    mkCtrl("LeftX-", "Left Stick Left", "Left Analog Stick", "LeftX-", "A", cx - 22, cy, true),
    mkCtrl("LeftX+", "Left Stick Right", "Left Analog Stick", "LeftX+", "D", cx + 22, cy, true)
  ];
  const STICK_R_CTRLS = (cx = 356, cy = 216, grp = "Right Analog Stick", labels = ["Right Stick Up", "Right Stick Down", "Right Stick Left", "Right Stick Right"]) => [
    mkCtrl("RightY-", labels[0], grp, "RightY-", "I", cx, cy - 22, true),
    mkCtrl("RightY+", labels[1], grp, "RightY+", "K", cx, cy + 22, true),
    mkCtrl("RightX-", labels[2], grp, "RightX-", "J", cx - 22, cy, true),
    mkCtrl("RightX+", labels[3], grp, "RightX+", "L", cx + 22, cy, true)
  ];

  const CONTROLLER_LAYOUTS = {
    nes: {
      id: "nes", systemId: "nes", name: "NES Control Pad", shape: "nes",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [122, 122, 92, 152][i], y: [152, 212, 182, 182][i] })),
        mkCtrl("Select", "Select", "System", "Select", "Shift", 232, 198),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 292, 198),
        mkCtrl("B", "B Button", "Face Buttons", "South", "Z", 394, 192),
        mkCtrl("A", "A Button", "Face Buttons", "East", "X", 458, 192)
      ]
    },
    snes: {
      id: "snes", systemId: "snes", name: "Super Nintendo Controller", shape: "snes",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [130, 130, 100, 160][i], y: [154, 214, 184, 184][i] })),
        mkCtrl("Select", "Select", "System", "Select", "Shift", 236, 194),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 298, 194),
        mkCtrl("L", "L Shoulder", "Shoulders", "L1", "Q", 136, 74),
        mkCtrl("R", "R Shoulder", "Shoulders", "R1", "W", 424, 74),
        mkCtrl("X", "X (Top)", "Face Buttons", "North", "S", 424, 146),
        mkCtrl("A", "A (Right)", "Face Buttons", "East", "X", 464, 184),
        mkCtrl("B", "B (Bottom)", "Face Buttons", "South", "Z", 424, 222),
        mkCtrl("Y", "Y (Left)", "Face Buttons", "West", "A", 384, 184)
      ]
    },
    gb: {
      id: "gb", systemId: "gb", name: "Game Boy / GBC Handheld", shape: "gb",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [158, 158, 130, 186][i], y: [188, 240, 214, 214][i] })),
        mkCtrl("Select", "Select", "System", "Select", "Shift", 242, 290),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 304, 290),
        mkCtrl("B", "B Button", "Face Buttons", "South", "Z", 362, 226),
        mkCtrl("A", "A Button", "Face Buttons", "East", "X", 418, 204)
      ]
    },
    gbc: {
      id: "gbc", systemId: "gbc", name: "Game Boy Color Handheld", shape: "gb", sameAs: "gb",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [158, 158, 130, 186][i], y: [188, 240, 214, 214][i] })),
        mkCtrl("Select", "Select", "System", "Select", "Shift", 242, 290),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 304, 290),
        mkCtrl("B", "B Button", "Face Buttons", "South", "Z", 362, 226),
        mkCtrl("A", "A Button", "Face Buttons", "East", "X", 418, 204)
      ]
    },
    n64: {
      id: "n64", systemId: "n64", name: "Nintendo 64 Three-Prong", shape: "n64",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [122, 122, 94, 150][i], y: [122, 174, 148, 148][i] })),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 280, 150),
        mkCtrl("L", "L Shoulder", "Shoulders & Z", "L1", "Q", 122, 56),
        mkCtrl("R", "R Shoulder", "Shoulders & Z", "R1", "E", 438, 56),
        mkCtrl("L2", "Z Trigger (Center)", "Shoulders & Z", "L2", "Space", 280, 326),
        mkCtrl("B", "B Button", "Face & C-Buttons", "West", "X", 368, 166),
        mkCtrl("A", "A Button", "Face & C-Buttons", "South", "Z", 398, 198),
        ...STICK_L_CTRLS(280, 232).map(c => ({ ...c, group: "Octagonal Control Stick" })),
        ...STICK_R_CTRLS(436, 132, "Face & C-Buttons", ["C Up", "C Down", "C Left", "C Right"])
      ]
    },
    sms: {
      id: "sms", systemId: "sms", name: "Sega Master System Pad", shape: "sms",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [130, 130, 100, 160][i], y: [152, 212, 182, 182][i] })),
        mkCtrl("Select", "Console Reset", "System", "Select", "Shift", 252, 182),
        mkCtrl("Start", "Pause (Console)", "System", "Start", "Enter", 306, 182),
        mkCtrl("B", "Button 1 / Start", "Face Buttons", "South", "Z", 386, 190),
        mkCtrl("A", "Button 2", "Face Buttons", "East", "X", 448, 190)
      ]
    },
    sg1000: {
      id: "sg1000", systemId: "sg1000", name: "Sega SG-1000 Joystick", shape: "sg1000",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, label: ["Stick Up", "Stick Down", "Stick Left", "Stick Right"][i], x: [148, 148, 114, 182][i], y: [142, 210, 176, 176][i] })),
        mkCtrl("Start", "Pause", "System", "Start", "Enter", 280, 118),
        mkCtrl("B", "Button 1", "Face Buttons", "South", "Z", 382, 182),
        mkCtrl("A", "Button 2", "Face Buttons", "East", "X", 446, 182)
      ]
    },
    md3: {
      id: "md3", systemId: "md", name: "Sega Genesis 3-Button", shape: "md3", variants: ["md6", "md3"],
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [134, 134, 104, 164][i], y: [154, 214, 184, 184][i] })),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 280, 176),
        mkCtrl("Y", "A Button", "Face Buttons", "West", "A", 368, 200),
        mkCtrl("B", "B Button", "Face Buttons", "South", "Z", 412, 184),
        mkCtrl("A", "C Button", "Face Buttons", "East", "X", 456, 168)
      ]
    },
    md6: {
      id: "md6", systemId: "md", name: "Sega Genesis 6-Button", shape: "md6", variants: ["md6", "md3"],
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [134, 134, 104, 164][i], y: [154, 214, 184, 184][i] })),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 280, 168),
        mkCtrl("Select", "Mode", "System", "R1", "Tab", 422, 72),
        mkCtrl("L", "X Button", "Face Buttons", "L1", "Q", 364, 152),
        mkCtrl("X", "Y Button", "Face Buttons", "North", "S", 408, 138),
        mkCtrl("R", "Z Button", "Face Buttons", "R2", "W", 452, 124),
        mkCtrl("Y", "A Button", "Face Buttons", "West", "A", 364, 206),
        mkCtrl("B", "B Button", "Face Buttons", "South", "Z", 408, 192),
        mkCtrl("A", "C Button", "Face Buttons", "East", "X", 452, 178)
      ]
    },
    mcd: { id: "mcd", systemId: "mcd", name: "Sega CD 6-Button", shape: "md6", sameAs: "md6", variants: ["md6", "md3"], controls: [] },
    "32x": { id: "32x", systemId: "32x", name: "Sega 32X 6-Button", shape: "md6", sameAs: "md6", variants: ["md6", "md3"], controls: [] },
    psx: {
      id: "psx", systemId: "psx", name: "PlayStation Digital Pad", shape: "psx", variants: ["psx-ds", "psx"],
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [142, 142, 114, 170][i], y: [120, 176, 148, 148][i] })),
        mkCtrl("Select", "Select", "System", "Select", "Shift", 232, 152),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 328, 152),
        mkCtrl("L", "L1", "Shoulders & Triggers", "L1", "Q", 142, 62),
        mkCtrl("R", "R1", "Shoulders & Triggers", "R1", "W", 418, 62),
        mkCtrl("L2", "L2", "Shoulders & Triggers", "L2", "1", 142, 30),
        mkCtrl("R2", "R2", "Shoulders & Triggers", "R2", "2", 418, 30),
        mkCtrl("X", "Triangle", "Face Buttons", "North", "S", 418, 114),
        mkCtrl("A", "Circle", "Face Buttons", "East", "X", 456, 148),
        mkCtrl("B", "Cross", "Face Buttons", "South", "Z", 418, 182),
        mkCtrl("Y", "Square", "Face Buttons", "West", "A", 380, 148)
      ]
    },
    "psx-ds": {
      id: "psx-ds", systemId: "psx", name: "PlayStation DualShock", shape: "psx-ds", variants: ["psx-ds", "psx"],
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [142, 142, 114, 170][i], y: [120, 176, 148, 148][i] })),
        mkCtrl("Select", "Select", "System", "Select", "Shift", 232, 152),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 328, 152),
        mkCtrl("L", "L1", "Shoulders & Triggers", "L1", "Q", 142, 62),
        mkCtrl("R", "R1", "Shoulders & Triggers", "R1", "W", 418, 62),
        mkCtrl("L2", "L2", "Shoulders & Triggers", "L2", "1", 142, 30),
        mkCtrl("R2", "R2", "Shoulders & Triggers", "R2", "2", 418, 30),
        mkCtrl("X", "Triangle", "Face Buttons", "North", "S", 418, 114),
        mkCtrl("A", "Circle", "Face Buttons", "East", "X", 456, 148),
        mkCtrl("B", "Cross", "Face Buttons", "South", "Z", 418, 182),
        mkCtrl("Y", "Square", "Face Buttons", "West", "A", 380, 148),
        mkCtrl("L3", "L3 (Stick Click)", "Thumbstick Clicks", "LeftStick", "C", 204, 218),
        mkCtrl("R3", "R3 (Stick Click)", "Thumbstick Clicks", "RightStick", "V", 356, 218),
        ...STICK_L_CTRLS(204, 218),
        ...STICK_R_CTRLS(356, 218)
      ]
    },
    ps2: { id: "ps2", systemId: "ps2", name: "PS2 Digital Pad", shape: "psx", sameAs: "psx", variants: ["ps2-ds", "ps2"], controls: [] },
    "ps2-ds": { id: "ps2-ds", systemId: "ps2", name: "PlayStation 2 DualShock 2", shape: "psx-ds", sameAs: "psx-ds", variants: ["ps2-ds", "ps2"], controls: [] },
    saturn: {
      id: "saturn", systemId: "saturn", name: "Sega Saturn 6-Button", shape: "saturn",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [134, 134, 104, 164][i], y: [154, 214, 184, 184][i] })),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 280, 178),
        mkCtrl("L2", "L Shoulder", "Shoulders", "L1", "Q", 134, 62),
        mkCtrl("R2", "R Shoulder", "Shoulders", "R1", "E", 426, 62),
        mkCtrl("Y", "X Button", "Face Buttons", "West", "A", 364, 152),
        mkCtrl("X", "Y Button", "Face Buttons", "North", "S", 408, 138),
        mkCtrl("L", "Z Button", "Face Buttons", "R2", "D", 452, 124),
        mkCtrl("B", "A Button", "Face Buttons", "South", "Z", 364, 206),
        mkCtrl("A", "B Button", "Face Buttons", "East", "X", 408, 192),
        mkCtrl("R", "C Button", "Face Buttons", "R1", "C", 452, 178)
      ]
    },
    dreamcast: {
      id: "dreamcast", systemId: "dreamcast", name: "Sega Dreamcast + VMU", shape: "dreamcast",
      controls: [
        ...DPAD_CTRLS.map((c, i) => ({ ...c, x: [148, 148, 118, 178][i], y: [188, 244, 216, 216][i] })),
        mkCtrl("Start", "Start", "System", "Start", "Enter", 280, 260),
        mkCtrl("L2", "L Trigger", "Analog Triggers", "L2", "Q", 136, 48),
        mkCtrl("R2", "R Trigger", "Analog Triggers", "R2", "W", 424, 48),
        mkCtrl("X", "Y Button", "Face Buttons", "North", "S", 412, 126),
        mkCtrl("Y", "X Button", "Face Buttons", "West", "A", 374, 162),
        mkCtrl("A", "B Button", "Face Buttons", "East", "X", 450, 162),
        mkCtrl("B", "A Button", "Face Buttons", "South", "Z", 412, 198),
        ...STICK_L_CTRLS(148, 118).map(c => ({ ...c, group: "Hall-Effect Stick" }))
      ]
    }
  };
  Object.values(CONTROLLER_LAYOUTS).forEach(lay => {
    if (lay.sameAs && CONTROLLER_LAYOUTS[lay.sameAs] && (!lay.controls || !lay.controls.length)) {
      lay.controls = CONTROLLER_LAYOUTS[lay.sameAs].controls.map(c => ({ ...c }));
    }
  });

  // Seed default profiles for EVERY ONE of the 14 active consoles
  const DEFAULT_PROFILES = {};
  SYSTEMS.forEach(sys => {
    const lay = CONTROLLER_LAYOUTS[sys.controllerLayout] || CONTROLLER_LAYOUTS.snes;
    const baseBindings = {};
    const baseKeys = {};
    lay.controls.forEach(c => {
      baseBindings[c.id] = c.canonPad;
      baseKeys[c.id] = c.canonKey;
    });
    const list = [{ name: "Default", isDefault: true, bindings: baseBindings, keys: baseKeys }];
    if (sys.id === "snes") {
      list.push({ name: "Fighting 6-Button", isDefault: false, bindings: { ...baseBindings, L: "L2", R: "R2", X: "North", Y: "West" }, keys: { ...baseKeys, B: "J", A: "K", Y: "U", X: "I" } });
    } else if (sys.id === "psx" || sys.id === "ps2") {
      list.push({ name: "Shoulder Swap", isDefault: false, bindings: { ...baseBindings, L: "L2", L2: "L1", R: "R2", R2: "R1" }, keys: { ...baseKeys, L: "1", L2: "Q" } });
    } else if (sys.id === "n64") {
      list.push({ name: "C-Buttons Face Map", isDefault: false, bindings: { ...baseBindings, "RightY-": "North", "RightX-": "West", L2: "R2" }, keys: { ...baseKeys } });
    }
    DEFAULT_PROFILES[sys.id] = list;
  });

  // Endymion 8-Seat PlayerSlots initial state
  const DEFAULT_PLAYER_SLOTS = [
    { seat: 1, deviceName: "Legion Go S Controller (USB-HID)", family: "Xbox", guid: "03000000de280000ff11000001000000", connected: true, reserved: true, heldButtons: [] },
    { seat: 2, deviceName: "DualSense Wireless Controller", family: "PlayStation", guid: "050000004c050000e60c000000010000", connected: false, reserved: true, heldButtons: [] },
    { seat: 3, deviceName: "", family: "Generic", guid: "", connected: false, reserved: false, heldButtons: [] },
    { seat: 4, deviceName: "", family: "Generic", guid: "", connected: false, reserved: false, heldButtons: [] },
    { seat: 5, deviceName: "", family: "Generic", guid: "", connected: false, reserved: false, heldButtons: [] },
    { seat: 6, deviceName: "", family: "Generic", guid: "", connected: false, reserved: false, heldButtons: [] },
    { seat: 7, deviceName: "", family: "Generic", guid: "", connected: false, reserved: false, heldButtons: [] },
    { seat: 8, deviceName: "", family: "Generic", guid: "", connected: false, reserved: false, heldButtons: [] }
  ];

  const COLLECTIONS = [
    { id: "favorites", name: "Favorites", kind: "Smart", smartType: "favorites", badgeClass: "badge-rose", pinned: true, desc: "Every game you have hearted across all systems, computed live.", glow: "#F3C9D2" },
    { id: "recent_added", name: "Recently Played", kind: "Smart", smartType: "recent", badgeClass: "badge-success", pinned: false, desc: "Most recently played titles across your active cores.", glow: "#45C49E" },
    { id: "unplayed", name: "Unplayed Gems", kind: "Smart", smartType: "unplayed", badgeClass: "badge-neutral", pinned: false, desc: "Titles with zero minutes logged yet, ready for a first launch.", glow: "#60A5FA" },
    { id: "coop", name: "Couch Co-Op Nights", kind: "Smart", smartType: "coop", badgeClass: "badge-corona", pinned: false, desc: "2-to-4 player titles supporting simultaneous couch multiplayer.", glow: "#F6E7D8" },
    { id: "weekend_rpg", name: "Weekend RPGs", kind: "Custom", badgeClass: "badge-rose", pinned: true, desc: "Story-driven 16-bit and 32-bit epics queued for weekend play.", gameIds: ["chrono_trigger","ff6","ocarina_of_time","ff7","panzer_dragoon_saga","earthbound","phantasy_star","pokemon_red"], glow: "#A78BFA" },
    { id: "action_90s", name: "90s Action Showcase", kind: "Custom", badgeClass: "badge-neutral", pinned: false, desc: "Tight action-platformers and stealth classics.", gameIds: ["castlevania_sotn","crash_warped","super_metroid","mega_man_x","mgs","streets_of_rage_2","metroid_nes"], glow: "#38E2B0" },
    { id: "multi_disc", name: "Multi-Disc Epics", kind: "Custom", badgeClass: "badge-warn", pinned: false, desc: "Multi-disc PlayStation and Saturn adventures with Pause Menu disc swapping.", gameIds: ["ff7","panzer_dragoon_saga","mgs"], glow: "#F0B45A" },
    { id: "crt_showcase", name: "CRT Shader Showcase", kind: "Custom", badgeClass: "badge-success", pinned: false, desc: "240p pixel art titles tuned for Balanced and Accurate aperture-grille phosphors.", gameIds: ["chrono_trigger","castlevania_sotn","super_metroid","sonic_2","super_mario_bros_3"], glow: "#E8B34B" }
  ];

  // Serenity Real CRT Parameters (CRT_BOARD_ORDER first + Lottes + Handheld LCD + Libretro .slangp Presets)
  const SERENITY_BOARD_ORDER = [
    { key: "signal", label: "Signal Path", group: "Board Priority", tier: "Structural", kind: "choice", choices: ["RGB", "S-Video", "Composite"], def: "RGB", unit: "", desc: "Simulated analog cable encoding before shadow mask." },
    { key: "standard", label: "Television Standard", group: "Board Priority", tier: "Structural", kind: "choice", choices: ["NTSC", "PAL", "Game"], def: "NTSC", unit: "", desc: "Phosphor chromaticity and dot-clock timing." },
    { key: "curvature", label: "Tube Curvature", group: "Board Priority", tier: "Live Uniform", kind: "range", min: 0, max: 50, step: 2, def: 18, unit: "%", desc: "CRT glass sphericity barrel warp." },
    { key: "level", label: "Brightness Level", group: "Board Priority", tier: "Structural", kind: "choice", choices: ["Bright", "Tube"], def: "Bright", unit: "", desc: "Compensated bright headroom vs dim authentic phosphor tube." },
    { key: "mask", label: "Phosphor Mask", group: "Board Priority", tier: "Structural", kind: "choice", choices: ["Screen", "None", "Grille", "Slot", "Dot"], def: "Grille", unit: "", desc: "Physical shadow mask / aperture grille geometry." },
    { key: "maskDepth", label: "Mask Depth", group: "Board Priority", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 4, def: 62, unit: "%", desc: "Contrast separation between active phosphors and unlit grille." },
    { key: "glare", label: "Glass Glare", group: "Board Priority", tier: "Structural", kind: "range", min: 0, max: 40, step: 2, def: 8, unit: "%", desc: "Subtle ambient room reflection across curved CRT glass." }
  ];

  const SERENITY_EXTRA_PARAMS = [
    { key: "displayNits", label: "Display Luminance", group: "Calibration & Optics", tier: "Live Uniform", kind: "range", min: 150, max: 1000, step: 25, def: 400, unit: " nits" },
    { key: "tubeNits", label: "Target Tube White", group: "Calibration & Optics", tier: "Live Uniform", kind: "range", min: 80, max: 350, step: 10, def: 220, unit: " nits" },
    { key: "gamma", label: "CRT Gamma EOTF", group: "Calibration & Optics", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.8, step: 0.05, def: 2.4, unit: "" },
    { key: "scanlines", label: "Scanline Strength", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 4, def: 68, unit: "%" },
    { key: "bloom", label: "Halation Bloom", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 4, def: 24, unit: "%" },
    { key: "persistence", label: "Phosphor Persistence", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 0, max: 60, step: 2, def: 14, unit: " ms" },
    { key: "convergence", label: "RGB Convergence Offset", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 0, max: 50, step: 2, def: 12, unit: "%" },
    { key: "beamMin", label: "Min Beam Width", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 20, max: 80, step: 5, def: 45, unit: "%" },
    { key: "beamMax", label: "Max Beam Width", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 60, max: 120, step: 5, def: 90, unit: "%" },
    { key: "focus", label: "Electron Gun Focus", group: "Beam & Phosphor", tier: "Live Uniform", kind: "range", min: 40, max: 100, step: 2, def: 82, unit: "%" },
    { key: "halation", label: "Glass Backscatter", group: "Calibration & Optics", tier: "Live Uniform", kind: "range", min: 0, max: 50, step: 2, def: 20, unit: "%" },
    { key: "shadowMaskPitch", label: "Triad Pitch", group: "Calibration & Optics", tier: "Structural", kind: "range", min: 1.0, max: 4.0, step: 0.5, def: 2.0, unit: " px" },
    { key: "cornerRadius", label: "Bezel Corner Radius", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 0, max: 20, step: 1, def: 4, unit: " px" },
    { key: "vignette", label: "Tube Edge Vignette", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 0, max: 40, step: 2, def: 16, unit: "%" },
    { key: "saturation", label: "Chroma Saturation", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 70, max: 130, step: 5, def: 100, unit: "%" },
    { key: "warmth", label: "White Point Temperature", group: "Calibration & Optics", tier: "Live Uniform", kind: "range", min: 5500, max: 9300, step: 100, def: 6500, unit: " K" },
    { key: "blackLevel", label: "Black Lift Floor", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 0, max: 15, step: 1, def: 0, unit: "%" },
    { key: "chromaBandwidth", label: "Chroma Bandwidth", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 30, max: 100, step: 5, def: 80, unit: "%" },
    { key: "lumaSharpness", label: "Luma Sharpness", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 20, max: 100, step: 5, def: 65, unit: "%" },
    { key: "dotCrawl", label: "Composite Dot Crawl", group: "Geometry & Tuning", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 10, def: 0, unit: "%" }
  ];

  const LOTTES_CRT_PARAMS = [
    { key: "hardScan", label: "hardScan (Scanline Hardness)", group: "Lottes Beam", tier: "Live Uniform", kind: "range", min: -20, max: 0, step: 1, def: -8, unit: "" },
    { key: "hardPix", label: "hardPix (Horizontal Sharpness)", group: "Lottes Beam", tier: "Live Uniform", kind: "range", min: -20, max: 0, step: 1, def: -3, unit: "" },
    { key: "warpX", label: "warpX (Horizontal Curve)", group: "Lottes Geometry", tier: "Live Uniform", kind: "range", min: 0, max: 0.125, step: 0.005, def: 0.031, unit: "" },
    { key: "warpY", label: "warpY (Vertical Curve)", group: "Lottes Geometry", tier: "Live Uniform", kind: "range", min: 0, max: 0.125, step: 0.005, def: 0.041, unit: "" },
    { key: "maskDark", label: "maskDark (Shadow Mask Dark)", group: "Lottes Mask", tier: "Live Uniform", kind: "range", min: 0, max: 2, step: 0.05, def: 0.5, unit: "" },
    { key: "maskLight", label: "maskLight (Shadow Mask Peak)", group: "Lottes Mask", tier: "Live Uniform", kind: "range", min: 0, max: 2, step: 0.05, def: 1.5, unit: "" },
    { key: "brightBoost", label: "brightBoost (Luminance Comp)", group: "Lottes Mask", tier: "Live Uniform", kind: "range", min: 0.5, max: 2.0, step: 0.05, def: 1.0, unit: "×" },
    { key: "hardBloomPix", label: "hardBloomPix (Bloom Spread X)", group: "Lottes Bloom", tier: "Live Uniform", kind: "range", min: -2.0, max: -0.5, step: 0.1, def: -1.5, unit: "" },
    { key: "hardBloomScan", label: "hardBloomScan (Bloom Spread Y)", group: "Lottes Bloom", tier: "Live Uniform", kind: "range", min: -4.0, max: -1.0, step: 0.1, def: -2.0, unit: "" },
    { key: "bloomAmount", label: "bloomAmount (Glow Intensity)", group: "Lottes Bloom", tier: "Live Uniform", kind: "range", min: 0, max: 1.0, step: 0.05, def: 0.15, unit: "" },
    { key: "shape", label: "shape (Mask Dot Geometry)", group: "Lottes Mask", tier: "Live Uniform", kind: "range", min: 1.0, max: 4.0, step: 0.25, def: 2.0, unit: "" }
  ];

  const LCD_BASE_PARAMS = [
    { key: "lcdGrid", label: "Pixel Grid Contrast", group: "Handheld LCD Panel", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 5, def: 72, unit: "%" },
    { key: "lcdResponse", label: "Liquid Crystal Ghosting", group: "Handheld LCD Panel", tier: "Live Uniform", kind: "range", min: 0, max: 40, step: 2, def: 14, unit: " ms" },
    { key: "lcdGamma", label: "Panel Gamma Curve", group: "Handheld LCD Panel", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.6, step: 0.05, def: 2.2, unit: "" },
    { key: "lcdColorMode", label: "Color Matrix Profile", group: "Handheld LCD Panel", tier: "Structural", kind: "choice", choices: ["Authentic", "Balanced", "Vivid"], def: "Authentic", unit: "" },
    { key: "lcdAmbient", label: "Reflective Luminance", group: "Handheld LCD Panel", tier: "Live Uniform", kind: "range", min: 120, max: 420, step: 20, def: 240, unit: " nits" }
  ];

  const SHADERS = {
    packMeta: {
      count: 312,
      sizeLabel: "18.4 MiB",
      compiledSpirv: 24,
      folderPath: "~/.local/share/emusen/shaders",
      repoLabel: "libretro/slang-shaders"
    },
    sources: ["all", "recent", "builtin", "packs", "favorites"],
    folders: ["all", "crt/", "handheld/", "ntsc/", "scalers/", "deblur/", "bezel/"],
    boardOrderParams: SERENITY_BOARD_ORDER,
    extraParams: SERENITY_EXTRA_PARAMS,
    lottesParams: LOTTES_CRT_PARAMS,
    lcdBaseParams: LCD_BASE_PARAMS,
    presets: [
      { id: "effect.CRT.balanced", name: "Serenity CRT (Balanced)", cat: "CRT", source: "Built-in", scopeType: "tv", folder: "", passes: 4, cost: "1.1 ms", spirv: true, fav: true, desc: "Physically modelled aperture grille, subtle halation bloom, and soft scanlines tuned for 1200p/1080p.", params: [...SERENITY_BOARD_ORDER, ...SERENITY_EXTRA_PARAMS] },
      { id: "effect.CRT.performance", name: "Serenity CRT (Fast)", cat: "CRT", source: "Built-in", scopeType: "tv", folder: "", passes: 2, cost: "0.4 ms", spirv: true, fav: true, desc: "Lightweight physical scanlines and shadow mask for extended handheld battery life.", params: [...SERENITY_BOARD_ORDER, ...SERENITY_EXTRA_PARAMS] },
      { id: "effect.CRT.accurate", name: "Serenity CRT (Accurate)", cat: "CRT", source: "Built-in", scopeType: "tv", folder: "", passes: 6, cost: "3.2 ms", spirv: true, fav: false, desc: "Full phosphor triad decay, dynamic beam width, bloom, and curved CRT glass (3× GPU cost).", params: [...SERENITY_BOARD_ORDER, ...SERENITY_EXTRA_PARAMS] },
      { id: "effect.CRT.lottes", name: "Serenity CRT (Lottes)", cat: "CRT", source: "Built-in", scopeType: "tv", folder: "", passes: 2, cost: "0.6 ms", spirv: true, fav: false, desc: "Timothy Lottes crisp CRT shadow mask and bloom model with 11 direct beam/warp uniforms.", params: LOTTES_CRT_PARAMS },
      { id: "effect.None.nearest", name: "Off (Sharp Nearest Pixels)", cat: "Sharp Pixel", source: "Built-in", scopeType: "any", folder: "", passes: 0, cost: "0.0 ms", spirv: true, fav: false, desc: "Raw integer/nearest-neighbor pixels with zero shader post-processing.", params: [] },

      // Built-in Serenity Handheld LCDs (GB / GBC live + GBA planned)
      { id: "effect.LCD.gb_dmg", name: "Game Boy LCD (DMG Olive)", cat: "LCD Handheld", source: "Built-in", scopeType: "handheld", folder: "", passes: 2, cost: "0.5 ms", spirv: true, fav: true, lcdTint: "dmg", desc: "Pea-soup reflective supertwist dot-matrix LCD with authentic passive pixel shadow.", params: [...LCD_BASE_PARAMS, { key: "dmgTone", label: "DMG Green Shift", group: "DMG Palette", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 5, def: 75, unit: "%" }] },
      { id: "effect.LCD.gb_pocket", name: "Game Boy Pocket LCD (FSTN)", cat: "LCD Handheld", source: "Built-in", scopeType: "handheld", folder: "", passes: 2, cost: "0.5 ms", spirv: true, fav: false, lcdTint: "pocket", desc: "Crisp high-contrast silver monochrome FSTN LCD grid.", params: LCD_BASE_PARAMS },
      { id: "effect.LCD.gb_light", name: "Game Boy Light LCD (EL)", cat: "LCD Handheld", source: "Built-in", scopeType: "handheld", folder: "", passes: 2, cost: "0.5 ms", spirv: true, fav: false, lcdTint: "light", desc: "Electroluminescent teal backlight LCD matrix glow.", params: LCD_BASE_PARAMS },
      { id: "effect.LCD.gbc", name: "Game Boy Color LCD (TFT)", cat: "LCD Handheld", source: "Built-in", scopeType: "handheld", folder: "", passes: 2, cost: "0.6 ms", spirv: true, fav: true, lcdTint: "gbc", desc: "Sub-pixel reflective TFT color matrix and authentic low-saturation gamut curve.", params: [...LCD_BASE_PARAMS, { key: "gbcDesat", label: "TFT Gamut Roll-off", group: "Color Matrix", tier: "Live Uniform", kind: "range", min: 0, max: 100, step: 5, def: 60, unit: "%" }] },
      { id: "effect.LCD.gba", name: "Game Boy Advance LCD", cat: "LCD Handheld", source: "Built-in", scopeType: "handheld", folder: "", passes: 2, cost: "0.6 ms", spirv: false, fav: false, planned: true, lcdTint: "gba", desc: "Reflective handheld TFT LCD preset staged for GBA.", params: LCD_BASE_PARAMS },
      { id: "effect.LCD.gba_sp101", name: "GBA SP AGS-101 LCD", cat: "LCD Handheld", source: "Built-in", scopeType: "handheld", folder: "", passes: 2, cost: "0.6 ms", spirv: false, fav: false, planned: true, lcdTint: "gbc", desc: "Backlit handheld TFT panel preset staged for GBA SP.", params: LCD_BASE_PARAMS },

      // Downloaded Libretro .slangp Presets (6 authentic folders)
      { id: "crt/crt-royale.slangp", name: "crt/crt-royale.slangp", cat: "CRT", source: "Packs", scopeType: "tv", folder: "crt/", passes: 12, cost: "3.8 ms", spirv: true, fav: true, desc: "Multi-pass Trinitron aperture grille simulation with electron beam dynamics and halation.", params: [
        { key: "crt_gamma", label: "crt_gamma", group: "Luminance", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.8, step: 0.05, def: 2.5, unit: "" },
        { key: "lcd_gamma", label: "lcd_gamma", group: "Luminance", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.6, step: 0.05, def: 2.2, unit: "" },
        { key: "levels_contrast", label: "levels_contrast", group: "Luminance", tier: "Live Uniform", kind: "range", min: 0.5, max: 1.5, step: 0.05, def: 1.0, unit: "" },
        { key: "halation_weight", label: "halation_weight", group: "Bloom & Diffusion", tier: "Live Uniform", kind: "range", min: 0, max: 0.3, step: 0.01, def: 0.06, unit: "" },
        { key: "diffusion_weight", label: "diffusion_weight", group: "Bloom & Diffusion", tier: "Live Uniform", kind: "range", min: 0, max: 0.3, step: 0.01, def: 0.08, unit: "" },
        { key: "mask_type", label: "mask_type", group: "Mask Geometry", tier: "Live Uniform", kind: "choice", choices: ["Aperture Grille", "Slot Mask", "Shadow Mask"], def: "Aperture Grille", unit: "" },
        { key: "geom_curvature", label: "geom_curvature", group: "Geometry", tier: "Live Uniform", kind: "switch", def: true, unit: "" }
      ] },
      { id: "crt/crt-guest-advanced.slangp", name: "crt/crt-guest-advanced.slangp", cat: "CRT", source: "Packs", scopeType: "tv", folder: "crt/", passes: 9, cost: "2.6 ms", spirv: true, fav: false, desc: "Flexible guest.r multi-pass CRT shader with customizable mask, scanline beam, and glow.", params: [
        { key: "g_crtgam", label: "g_crtgam (CRT Gamma)", group: "Brightness", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.8, step: 0.05, def: 2.4, unit: "" },
        { key: "glow", label: "glow (Mask Bloom)", group: "Glow", tier: "Live Uniform", kind: "range", min: 0, max: 0.5, step: 0.02, def: 0.14, unit: "" },
        { key: "halation", label: "halation (Phosphor Glow)", group: "Glow", tier: "Live Uniform", kind: "range", min: 0, max: 0.5, step: 0.02, def: 0.12, unit: "" },
        { key: "shadowMask", label: "shadowMask (Type)", group: "Mask", tier: "Live Uniform", kind: "choice", choices: ["CGWG", "Lottes", "Trinitron", "Slot"], def: "Trinitron", unit: "" },
        { key: "scanline1", label: "scanline1 (Beam Min)", group: "Scanlines", tier: "Live Uniform", kind: "range", min: 2, max: 14, step: 1, def: 6, unit: "" },
        { key: "interlace_b", label: "interlace_bob (480i)", group: "Scanlines", tier: "Live Uniform", kind: "switch", def: true, unit: "" }
      ] },
      { id: "crt/crt-geom.slangp", name: "crt/crt-geom.slangp", cat: "CRT", source: "Packs", scopeType: "tv", folder: "crt/", passes: 3, cost: "0.9 ms", spirv: true, fav: false, desc: "Classic curved CRT geometry, corner rounding, tilt, and 3-pass aperture grille mask.", params: [
        { key: "CRTgamma", label: "CRTgamma", group: "Optics", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.8, step: 0.05, def: 2.4, unit: "" },
        { key: "R", label: "R (Curvature Radius)", group: "Geometry", tier: "Live Uniform", kind: "range", min: 1.0, max: 6.0, step: 0.25, def: 2.0, unit: "" },
        { key: "cornersize", label: "cornersize", group: "Geometry", tier: "Live Uniform", kind: "range", min: 0, max: 0.08, step: 0.005, def: 0.03, unit: "" },
        { key: "dotmask", label: "dotmask", group: "Mask", tier: "Live Uniform", kind: "choice", choices: ["Off", "Magenta/Green", "RGB Triad"], def: "RGB Triad", unit: "" }
      ] },
      { id: "ntsc/ntsc-adaptive.slangp", name: "ntsc/ntsc-adaptive.slangp", cat: "Composite / NTSC", source: "Packs", scopeType: "tv", folder: "ntsc/", passes: 4, cost: "1.3 ms", spirv: true, fav: false, desc: "Adaptive 2-phase/3-phase NTSC composite rainbow & Genesis waterfall dithering blend.", params: [
        { key: "ntsc_quality", label: "Signal Encoding", group: "NTSC Modulator", tier: "Live Uniform", kind: "choice", choices: ["Composite 2-Phase", "Composite 3-Phase", "S-Video"], def: "Composite 3-Phase", unit: "" },
        { key: "ntsc_sat", label: "ntsc_sat", group: "Color", tier: "Live Uniform", kind: "range", min: 0.6, max: 1.5, step: 0.05, def: 1.0, unit: "" },
        { key: "ntsc_sharp", label: "ntsc_sharp", group: "Color", tier: "Live Uniform", kind: "range", min: -0.5, max: 1.0, step: 0.05, def: 0.2, unit: "" },
        { key: "ntsc_fields", label: "Merge Fields", group: "NTSC Modulator", tier: "Live Uniform", kind: "switch", def: false, unit: "" }
      ] },
      { id: "handheld/lcd3x.slangp", name: "handheld/lcd3x.slangp", cat: "LCD Handheld", source: "Packs", scopeType: "handheld", folder: "handheld/", passes: 2, cost: "0.4 ms", spirv: true, fav: false, desc: "Lightweight RGB sub-pixel handheld grid scaler with minimal brightness drop.", params: [
        { key: "brighten_scanlines", label: "brighten_scanlines", group: "LCD Grid", tier: "Live Uniform", kind: "range", min: 0, max: 32, step: 2, def: 16, unit: "" },
        { key: "brighten_lcd", label: "brighten_lcd", group: "LCD Grid", tier: "Live Uniform", kind: "range", min: 0, max: 16, step: 1, def: 4, unit: "" }
      ] },
      { id: "handheld/dot.slangp", name: "handheld/dot.slangp", cat: "LCD Handheld", source: "Packs", scopeType: "handheld", folder: "handheld/", passes: 3, cost: "0.5 ms", spirv: true, fav: false, desc: "Low-cost monochrome/color dot-matrix pixel grid shader for handheld panels.", params: [
        { key: "grid_strength", label: "grid_strength", group: "Matrix", tier: "Live Uniform", kind: "range", min: 0, max: 1, step: 0.05, def: 0.55, unit: "" },
        { key: "gamma", label: "gamma", group: "Matrix", tier: "Live Uniform", kind: "range", min: 1.8, max: 2.6, step: 0.05, def: 2.2, unit: "" },
        { key: "shine", label: "Glass Highlight", group: "Matrix", tier: "Live Uniform", kind: "switch", def: true, unit: "" }
      ] },
      { id: "scalers/xbrz-freescale.slangp", name: "scalers/xbrz-freescale.slangp", cat: "Sharp Pixel", source: "Packs", scopeType: "any", folder: "scalers/", passes: 2, cost: "1.1 ms", spirv: false, fav: false, desc: "Edge-interpolating xBRZ smooth sprite scaler with selectable resolution multiplier.", params: [
        { key: "xbrz_scale", label: "Scale Factor", group: "Scaler", tier: "Live Uniform", kind: "choice", choices: ["Auto", "2x", "4x", "6x"], def: "Auto", unit: "" },
        { key: "eq_tol", label: "Equal Color Tolerance", group: "Scaler", tier: "Live Uniform", kind: "range", min: 10, max: 60, step: 5, def: 30, unit: "" }
      ] },
      { id: "scalers/scalefx.slangp", name: "scalers/scalefx.slangp", cat: "Sharp Pixel", source: "Packs", scopeType: "any", folder: "scalers/", passes: 5, cost: "1.9 ms", spirv: false, fav: false, desc: "Clean corner-preserving 5-pass ScaleFX edge reconstruction without blur.", params: [
        { key: "SFX_CLR", label: "SFX_CLR (Threshold)", group: "Edge Detection", tier: "Live Uniform", kind: "range", min: 0.1, max: 0.8, step: 0.05, def: 0.35, unit: "" },
        { key: "SFX_SAA", label: "SFX_SAA (Subpixel AA)", group: "Edge Detection", tier: "Live Uniform", kind: "switch", def: true, unit: "" },
        { key: "SFX_SCN", label: "SFX_SCN (Corners)", group: "Edge Detection", tier: "Live Uniform", kind: "switch", def: true, unit: "" }
      ] },
      { id: "deblur/n64-vi-deblur.slangp", name: "deblur/n64-vi-deblur.slangp", cat: "Sharp Pixel", source: "Packs", scopeType: "tv", folder: "deblur/", passes: 2, cost: "0.6 ms", spirv: true, fav: true, desc: "Reverses Nintendo 64 Video Interface horizontal bilateral blur back to native pixels.", params: [
        { key: "DEBLUR", label: "Deblur Strength", group: "VI Filter", tier: "Live Uniform", kind: "range", min: 0.5, max: 3.0, step: 0.25, def: 1.5, unit: "" },
        { key: "SMART", label: "Smart Edge Guard", group: "VI Filter", tier: "Live Uniform", kind: "switch", def: true, unit: "" },
        { key: "OFFSET", label: "Sample Offset", group: "VI Filter", tier: "Live Uniform", kind: "range", min: 0.25, max: 1.25, step: 0.05, def: 0.65, unit: "" }
      ] },
      { id: "bezel/mega-bezel-adv.slangp", name: "bezel/mega-bezel-adv.slangp", cat: "CRT", source: "Packs", scopeType: "tv", folder: "bezel/", passes: 18, cost: "5.4 ms", spirv: true, fav: false, desc: "Full HSM Mega Bezel reflective cabinet frame surrounding a calibrated CRT viewport.", params: [
        { key: "HSM_ASPECT_MODE", label: "HSM Aspect Mode", group: "Cabinet Frame", tier: "Live Uniform", kind: "choice", choices: ["Auto", "4:3", "Explicit"], def: "Auto", unit: "" },
        { key: "HSM_CURVATURE", label: "Bezel & Screen Curve", group: "Cabinet Frame", tier: "Live Uniform", kind: "switch", def: true, unit: "" },
        { key: "HSM_BEZEL_OPACITY", label: "Inner Bezel Opacity", group: "Cabinet Frame", tier: "Live Uniform", kind: "range", min: 20, max: 100, step: 5, def: 90, unit: "%" },
        { key: "HSM_REFLECTION_BRIGHT", label: "Bezel Reflection Gain", group: "Reflections", tier: "Live Uniform", kind: "range", min: 0, max: 150, step: 5, def: 85, unit: "%" }
      ] }
    ],
    lcdFilters: [
      { id: "gb-dmg", name: "Game Boy (DMG Olive)", desc: "Authentic pea-soup reflective dot-matrix pixel grid.", planned: false },
      { id: "gb-pocket", name: "Game Boy Pocket (FSTN)", desc: "Crisp silver monochrome FSTN LCD contrast.", planned: false },
      { id: "gb-light", name: "Game Boy Light (EL)", desc: "Electroluminescent teal backlight LCD matrix.", planned: false },
      { id: "gbc", name: "Game Boy Color (TFT)", desc: "Sub-pixel TFT panel color correction & fine grid.", planned: false },
      { id: "gba", name: "Game Boy Advance (Reflective)", desc: "Handheld LCD panel preset.", planned: true },
      { id: "gba-sp101", name: "GBA SP AGS-101 (Backlit)", desc: "Backlit handheld TFT panel preset.", planned: true }
    ]
  };

  // All 13 Live Cheat Codecs + PS2 PNACH [Planned]
  const CHEAT_CODECS = [
    { id: "nes.raw", sys: "nes", label: "NES Raw", full: "NES Address:Value", effect: "RAM Write", planned: false, hint: "Example: 075A:09" },
    { id: "nes.gg", sys: "nes", label: "Game Genie", full: "NES Game Genie (6/8 chars)", effect: "ROM Patch", planned: false, hint: "Example: SXIOPO" },
    { id: "snes.par", sys: "snes", label: "PAR", full: "SNES Pro Action Replay", effect: "RAM Write", planned: false, hint: "Example: 7E09C2:E703" },
    { id: "snes.gg", sys: "snes", label: "Game Genie", full: "SNES Game Genie (XXXX-XXXX)", effect: "ROM Patch", planned: false, hint: "Example: DD8F-6D64" },
    { id: "md.ar", sys: "md", label: "Action Replay", full: "Genesis Action Replay", effect: "RAM Write", planned: false, hint: "Example: FF1234:0063" },
    { id: "md.gg", sys: "md", label: "Game Genie", full: "Genesis Game Genie (XXXX-XXXX)", effect: "ROM Patch", planned: false, hint: "Example: ACBT-AA4R" },
    { id: "psx.gs", sys: "psx", label: "GameShark", full: "PlayStation GameShark", effect: "RAM Write", planned: false, hint: "Example: 800974A0 0063" },
    { id: "psx.xp", sys: "psx", label: "Xploder", full: "PlayStation Xploder", effect: "RAM Write", planned: false, hint: "Example: 300974A0 0063" },
    { id: "gb.gs", sys: "gb", label: "GameShark", full: "GB / GBC GameShark", effect: "RAM Write", planned: false, hint: "Example: 010F34C4" },
    { id: "gb.gg", sys: "gb", label: "Game Genie", full: "GB / GBC Game Genie", effect: "ROM Patch", planned: false, hint: "Example: 019-95B-E66" },
    { id: "n64.gs", sys: "n64", label: "GameShark", full: "Nintendo 64 GameShark", effect: "RAM Write", planned: false, hint: "Example: 8011A601 0140" },
    { id: "sms.par", sys: "sms", label: "PAR", full: "Master System / SG-1000 PAR", effect: "RAM Write", planned: false, hint: "Example: 00C018:03" },
    { id: "sms.gg", sys: "sms", label: "Game Genie", full: "Master System Game Genie", effect: "ROM Patch", planned: false, hint: "Example: 008-19B-E6E" },
    { id: "ps2.pnach", sys: "ps2", label: "PNACH", full: "CheatDevicePS2 / PCSX2 PNACH", effect: "PNACH [Planned]", planned: true, hint: "Example: patch=1,EE,20A1B400,word,05F5E0FF" }
  ];

  const CHEAT_DB_DEFAULTS = {
    sourceName: "Libretro Cheats DB [Live] + emusen-cheats [Planned]",
    lastUpdated: "2026-11-26 18:10",
    libretroFiles: 27929,
    ps2Games: 1480,
    ownedMatched: 14,
    unownedFiles: 27915,
    reclaimedMb: 312,
    pruned: false,
    autoTrim: false
  };

  const LIBRETRO_CHT_CATALOG = [
    {
      id: "cht_chrono_trigger", sys: "snes", filename: "Chrono Trigger (USA).cht", title: "Chrono Trigger", region: "USA",
      codec: "snes.par", matchedGameId: "chrono_trigger", planned: false, dbSystemFiles: 3412,
      entries: [
        { idx: 0, desc: "Max GP (9,999,999)", code: "7E2C53:7F\n7E2C54:96\n7E2C55:98", codec: "snes.par", effect: "RAM Write" },
        { idx: 1, desc: "Infinite HP in Battle (Crono)", code: "7E2603:E7\n7E2604:03", codec: "snes.par", effect: "RAM Write" },
        { idx: 2, desc: "Infinite MP in Battle (Crono)", code: "7E2607:63", codec: "snes.par", effect: "RAM Write" },
        { idx: 3, desc: "All Tech Skills Learned", code: "7E2837:FF", codec: "snes.par", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_super_metroid", sys: "snes", filename: "Super Metroid (Japan, USA).cht", title: "Super Metroid", region: "Japan, USA",
      codec: "snes.par", matchedGameId: "super_metroid", planned: false, dbSystemFiles: 3412,
      entries: [
        { idx: 0, desc: "Moon Jump (Hold L + B)", code: "7E0A1C:04", codec: "snes.par", effect: "RAM Write" },
        { idx: 1, desc: "Infinite Power Bombs", code: "7E09CE:32", codec: "snes.par", effect: "RAM Write" },
        { idx: 2, desc: "Instant Beam Charge", code: "7E0CD0:FF", codec: "snes.par", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_smw", sys: "snes", filename: "Super Mario World (USA).cht", title: "Super Mario World", region: "USA",
      codec: "snes.gg", matchedGameId: "smw", planned: false, dbSystemFiles: 3412,
      entries: [
        { idx: 0, desc: "Always Have Cape Mario", code: "7E0019:02", codec: "snes.par", effect: "RAM Write" },
        { idx: 1, desc: "Infinite 99 Lives", code: "7E0DBE:63", codec: "snes.par", effect: "RAM Write" },
        { idx: 2, desc: "Jump Higher (Game Genie)", code: "DFB0-6D0D", codec: "snes.gg", effect: "ROM Patch" }
      ]
    },
    {
      id: "cht_earthbound", sys: "snes", filename: "EarthBound (USA).cht", title: "EarthBound", region: "USA",
      codec: "snes.par", matchedGameId: null, planned: false, dbSystemFiles: 3412,
      entries: [
        { idx: 0, desc: "No Random Encounters", code: "7E4DCE:FF", codec: "snes.par", effect: "RAM Write" },
        { idx: 1, desc: "Max Cash on ATM Card", code: "7E9835:FF\n7E9836:FF", codec: "snes.par", effect: "RAM Write" },
        { idx: 2, desc: "Skip Homesickness Status", code: "7E99D9:00", codec: "snes.par", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_mmx", sys: "snes", filename: "Mega Man X (USA).cht", title: "Mega Man X", region: "USA",
      codec: "snes.par", matchedGameId: null, planned: false, dbSystemFiles: 3412,
      entries: [
        { idx: 0, desc: "Infinite Special Weapon Energy", code: "7E1FBE:1C", codec: "snes.par", effect: "RAM Write" },
        { idx: 1, desc: "All Armor Parts Unlocked", code: "7E1F99:FF", codec: "snes.par", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_oot", sys: "n64", filename: "The Legend of Zelda - Ocarina of Time (USA).cht", title: "The Legend of Zelda: Ocarina of Time", region: "USA",
      codec: "n64.gs", matchedGameId: "ocarina_of_time", planned: false, dbSystemFiles: 1290,
      entries: [
        { idx: 0, desc: "Infinite Magic Meter", code: "8011A603 0060", codec: "n64.gs", effect: "RAM Write" },
        { idx: 1, desc: "Infinite Arrows (50)", code: "8011A64D 0032", codec: "n64.gs", effect: "RAM Write" },
        { idx: 2, desc: "Press L to Levitate", code: "D01C84B5 0020\n811DAA90 40CB", codec: "n64.gs", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_goldeneye", sys: "n64", filename: "GoldenEye 007 (USA).cht", title: "GoldenEye 007", region: "USA",
      codec: "n64.gs", matchedGameId: null, planned: false, dbSystemFiles: 1290,
      entries: [
        { idx: 0, desc: "Unlock All Cheat Options", code: "80069650 FFFF", codec: "n64.gs", effect: "RAM Write" },
        { idx: 1, desc: "DK Mode + Paintball Always On", code: "800364D4 0001", codec: "n64.gs", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_sotn", sys: "psx", filename: "Castlevania - Symphony of the Night (USA).cht", title: "Castlevania: Symphony of the Night", region: "USA",
      codec: "psx.gs", matchedGameId: "castlevania_sotn", planned: false, dbSystemFiles: 4810,
      entries: [
        { idx: 0, desc: "Max Luck (99)", code: "80097BA4 0063", codec: "psx.gs", effect: "RAM Write" },
        { idx: 1, desc: "Infinite Double Jump / Gravity Boots", code: "800974A8 0001", codec: "psx.gs", effect: "RAM Write" },
        { idx: 2, desc: "Reveal Full Castle Map (200.6%)", code: "80097C10 FFFF", codec: "psx.gs", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_ff7", sys: "psx", filename: "Final Fantasy VII (USA).cht", title: "Final Fantasy VII", region: "USA",
      codec: "psx.gs", matchedGameId: "ff7", planned: false, dbSystemFiles: 4810,
      entries: [
        { idx: 0, desc: "Max Gil", code: "8009D260 423F\n8009D262 000F", codec: "psx.gs", effect: "RAM Write" },
        { idx: 1, desc: "No Random Battles", code: "8007173C 0000", codec: "psx.gs", effect: "RAM Write" },
        { idx: 2, desc: "Instant Limit Break Gauge (Cloud)", code: "8009C774 00FF", codec: "psx.gs", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_mgs1", sys: "psx", filename: "Metal Gear Solid (USA).cht", title: "Metal Gear Solid", region: "USA",
      codec: "psx.gs", matchedGameId: "mgs1", planned: false, dbSystemFiles: 4810,
      entries: [
        { idx: 0, desc: "Stealth Camouflage Always Active", code: "800B7558 0001", codec: "psx.gs", effect: "RAM Write" },
        { idx: 1, desc: "Infinite Bandana Ammo", code: "800B755A 0001", codec: "psx.gs", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_sonic2", sys: "md", filename: "Sonic the Hedgehog 2 (World).cht", title: "Sonic the Hedgehog 2", region: "World",
      codec: "md.ar", matchedGameId: "sonic_2", planned: false, dbSystemFiles: 2140,
      entries: [
        { idx: 0, desc: "Debug Mode + Level Select Enabled", code: "FFFFFA:0001\nFFFFD0:0001", codec: "md.ar", effect: "RAM Write" },
        { idx: 1, desc: "All 7 Chaos Emeralds Collected", code: "FFFFB1:0007", codec: "md.ar", effect: "RAM Write" },
        { idx: 2, desc: "Super Sonic Needs Only 1 Ring", code: "ACBT-AA4R", codec: "md.gg", effect: "ROM Patch" }
      ]
    },
    {
      id: "cht_ps4_md", sys: "md", filename: "Phantasy Star IV (USA).cht", title: "Phantasy Star IV", region: "USA",
      codec: "md.ar", matchedGameId: null, planned: false, dbSystemFiles: 2140,
      entries: [
        { idx: 0, desc: "Max Meseta After Battle", code: "FFEC9E:FFFF", codec: "md.ar", effect: "RAM Write" },
        { idx: 1, desc: "4x Experience Gain", code: "RE4T-A6W4", codec: "md.gg", effect: "ROM Patch" }
      ]
    },
    {
      id: "cht_metroid_nes", sys: "nes", filename: "Metroid (USA).cht", title: "Metroid", region: "USA",
      codec: "nes.gg", matchedGameId: "metroid_nes", planned: false, dbSystemFiles: 4120,
      entries: [
        { idx: 0, desc: "Infinite Energy", code: "SXIOPO", codec: "nes.gg", effect: "ROM Patch" },
        { idx: 1, desc: "Start with Wave Beam + Screw Attack", code: "6878:FF", codec: "nes.raw", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_crystal_gbc", sys: "gbc", filename: "Pokemon - Crystal Version (USA, Europe).cht", title: "Pokémon Crystal", region: "USA, Europe",
      codec: "gb.gs", matchedGameId: "pokemon_crystal", planned: false, dbSystemFiles: 1980,
      entries: [
        { idx: 0, desc: "99 Master Balls in Poké Mart Slot 1", code: "0101D5D5", codec: "gb.gs", effect: "RAM Write" },
        { idx: 1, desc: "Walk Through Walls (Toggle)", code: "0100FAC2", codec: "gb.gs", effect: "RAM Write" }
      ]
    },
    {
      id: "cht_sotc_ps2", sys: "ps2", filename: "Shadow of the Colossus (USA).pnach", title: "Shadow of the Colossus", region: "USA",
      codec: "ps2.pnach", matchedGameId: null, planned: true, dbSystemFiles: 1480,
      entries: [
        { idx: 0, desc: "60 FPS Uncapped Frame Rate Patch", code: "patch=1,EE,004A2B10,word,00000001", codec: "ps2.pnach", effect: "PNACH [Planned]" },
        { idx: 1, desc: "Disable Motion Blur & Bloom", code: "patch=1,EE,204C9140,word,00000000", codec: "ps2.pnach", effect: "PNACH [Planned]" }
      ]
    }
  ];

  // Real Readable Memory Cards across psx.card, ps2.card, n64.pak, mcd.backup, mcd.ramcart
  const MEMORY_CARDS = [
    {
      id: "psx_slot1",
      systemId: "psx",
      medium: "psx.card",
      name: "PS1 Shared Card · Slot 1A",
      mode: "Shared by Console",
      port: "Port 1",
      unitLabel: "Blocks",
      maxUnits: 15,
      capacity: "15 Blocks (128 KiB)",
      usedBlocks: 9,
      heldBy: null,
      path: "~/.local/share/emusen/saves/psx/slot1_shared.mcr",
      saves: [
        { id: "s1", game: "Castlevania: SOTN", code: "SLUS-00067", blocks: 2, updated: "Yesterday", color: "#9B1D47", info: "Alucard · Lv 42 · 189.4%", damaged: false },
        { id: "s2", game: "Final Fantasy VII", code: "SCUS-94163", blocks: 1, updated: "3 days ago", color: "#4CD4B0", info: "Disc 2 · Northern Crater · 24:10", damaged: false },
        { id: "s3", game: "Metal Gear Solid", code: "SLUS-00594", blocks: 1, updated: "8 days ago", color: "#94D2BD", info: "Tank Hangar · Normal · 06:18", damaged: false },
        { id: "s4", game: "Gran Turismo 2", code: "SCUS-94455", blocks: 5, updated: "2 weeks ago", color: "#60A5FA", info: "Garage · 18 Cars · 214,000 Cr", damaged: false }
      ]
    },
    {
      id: "psx_slot2",
      systemId: "psx",
      medium: "psx.card",
      name: "PS1 Backup Card · Slot 1B",
      mode: "Drawer Archive",
      port: "Port 2",
      unitLabel: "Blocks",
      maxUnits: 15,
      capacity: "15 Blocks (128 KiB)",
      usedBlocks: 2,
      heldBy: null,
      path: "~/.local/share/emusen/saves/psx/slot2_archive.mcr",
      saves: [
        { id: "s5", game: "Final Fantasy VII (Clear)", code: "SCUS-94163", blocks: 2, updated: "Last Month", color: "#4CD4B0", info: "Endgame Safe Backup", damaged: false }
      ]
    },
    {
      id: "ps2_slot1",
      systemId: "ps2",
      medium: "ps2.card",
      name: "PS2 Memory Card (8 MiB)",
      mode: "Shared by Console",
      port: "Port 1",
      unitLabel: "KiB",
      maxUnits: 8192,
      capacity: "8,192 KiB (16,384 Pages)",
      usedBlocks: 1640,
      heldBy: null,
      path: "~/.local/share/emusen/saves/ps2/mc0.ps2",
      saves: [
        { id: "s6", game: "Gran Turismo 3: A-Spec", code: "SCUS-97102", blocks: 1240, updated: "5 days ago", color: "#60A5FA", info: "A-Spec 48% · 34 Cars", damaged: false },
        { id: "s7", game: "Shadow of the Colossus", code: "SCUS-97472", blocks: 400, updated: "2 weeks ago", color: "#E8B34B", info: "Colossus 9 Defeated", damaged: false }
      ]
    },
    {
      id: "n64_pak1",
      systemId: "n64",
      medium: "n64.pak",
      name: "N64 Controller Pak · Port 1",
      mode: "Shared by Console",
      port: "Port 1",
      unitLabel: "Pages",
      maxUnits: 123,
      capacity: "123 Data Pages (32 KiB)",
      usedBlocks: 42,
      heldBy: null,
      path: "~/.local/share/emusen/saves/n64/pak1.mpk",
      saves: [
        { id: "s8", game: "Mario Kart 64", code: "MK64-USA", blocks: 42, updated: "1 week ago", color: "#D62839", info: "Ghost Data · Toad's Turnpike", damaged: false }
      ]
    },
    {
      id: "mcd_backup",
      systemId: "mcd",
      medium: "mcd.backup",
      name: "Sega CD Internal Backup RAM",
      mode: "Shared by Console",
      port: "Internal BRAM",
      unitLabel: "Blocks",
      maxUnits: 128,
      capacity: "8 KiB (128 Blocks)",
      usedBlocks: 34,
      heldBy: null,
      path: "~/.local/share/emusen/saves/mcd/internal_bram.brm",
      saves: [
        { id: "s9", game: "Sonic CD", code: "MK-4407", blocks: 34, updated: "6 days ago", color: "#38BDF8", info: "Time Attack · Stardust Speedway", damaged: false }
      ]
    },
    {
      id: "mcd_ramcart",
      systemId: "mcd",
      medium: "mcd.ramcart",
      name: "Sega CD Backup RAM Cart",
      mode: "Shared by Console",
      port: "Cartridge Slot",
      unitLabel: "Blocks",
      maxUnits: 2048,
      capacity: "128 KiB (2,048 Blocks)",
      usedBlocks: 180,
      heldBy: null,
      path: "~/.local/share/emusen/saves/mcd/backup_cart.brm",
      saves: [
        { id: "s10", game: "Lunar: Eternal Blue", code: "T-127015", blocks: 180, updated: "2 weeks ago", color: "#A78BFA", info: "Althena's Shrine · Lv 38", damaged: false }
      ]
    }
  ];

  // Installed Themes (EmuSen QML + ES-DE .xml) + emusen-themes 69 ES-DE Catalog [Planned]
  const THEMES = [
    {
      id: "Eclipse 2.0", name: "Eclipse 2.0", kind: "EmuSen", format: "EmuSen QML",
      author: "EmuSen Project", version: "2.0.1 (API 1.23)", commit: "built-in",
      licence: "EmuSen Built-In", compat: "Verified", surveyStatus: "Built-in QML · Verified Clean (0 issues)",
      status: "Clean · Built-in", desc: "Nocturnal solar-eclipse theme with corona highlights, 3D boxes, and live video previews.",
      splashes: ["Eclipse", "Moonrise"], supportsLight: true,
      variants: ["Hero + Shelf", "Split Workbench"], colorSchemes: ["Dark", "Light"], aspectRatios: ["16:10", "16:9"], fontSizes: ["Default", "Large", "Larger"], transitions: ["Slide", "Fade", "Instant"], languages: ["English"],
      preview: { bg: "#0B0C14", accent: "#F6E7D8", card: "#181C2B", style: "eclipse" }
    },
    {
      id: "Reference", name: "Reference", kind: "EmuSen", format: "EmuSen QML",
      author: "EmuSen Project", version: "1.9.4 (API 1.23)", commit: "built-in",
      licence: "EmuSen Built-In", compat: "Verified", surveyStatus: "Built-in Kit · Verified Clean (0 issues)",
      status: "Clean · Built-in", desc: "Minimalist text-first diagnostic shelf theme built directly on EmuSen.Kit.",
      splashes: ["Moonrise", "Eclipse"], supportsLight: true,
      variants: ["Text List", "Dense Table"], colorSchemes: ["Dark", "Light"], aspectRatios: ["16:10", "16:9"], fontSizes: ["Small", "Medium", "Large"], transitions: ["Instant", "Fade"], languages: ["English"],
      preview: { bg: "#111319", accent: "#7EE3C2", card: "#1B1F2A", style: "reference" }
    },
    {
      id: "Art Book Next", name: "Art Book Next", kind: "ES-DE", format: "ES-DE (.xml)",
      author: "anthonycaccese", version: "2026.10", commit: "74e9a1b",
      licence: "MIT", compat: "Verified", surveyStatus: "ES-DE Survey: Loads clean · All views drawn",
      status: "Verified · ES-DE", desc: "Clean editorial ES-DE theme loaded read-only via EmuSen.Esde compatibility loader.",
      splashes: ["Eclipse", "Moonrise"], supportsLight: true,
      variants: ["Carousel", "Tiles Grid", "Minimal List"], colorSchemes: ["Dark", "Light", "OLED Black"], aspectRatios: ["16:10", "16:9", "4:3"], fontSizes: ["Small", "Medium", "Large"], transitions: ["Slide", "Fade", "Instant"], languages: ["English", "Japanese", "French"],
      preview: { bg: "#181A20", accent: "#60A5FA", card: "#242834", style: "artbook" }
    },
    {
      id: "Modern Minimal", name: "Modern Minimal", kind: "ES-DE", format: "ES-DE (.xml)",
      author: "es-de-community", version: "1.4.2", commit: "3a812cf",
      licence: "CC BY-NC-SA", compat: "Compatible", surveyStatus: "ES-DE Survey: Loads · 2 minor grid clip notes",
      status: "2 Layout Notes", desc: "External ES-DE theme package checked with EmuSen theme verifier.",
      splashes: ["Moonrise"], supportsLight: true,
      variants: ["Grid", "Textlist"], colorSchemes: ["Dark", "Light", "Nord Slate"], aspectRatios: ["16:9", "16:10"], fontSizes: ["Medium", "Small", "Large"], transitions: ["Fade", "Slide"], languages: ["English", "Spanish"],
      preview: { bg: "#14181F", accent: "#F472B6", card: "#1F2530", style: "grid" }
    }
  ];

  // Representative sample from RedQuE3n/emusen-themes (69 ES-DE catalog themes [Planned])
  const THEME_CATALOG = [
    { id: "Iconic", name: "Iconic (ES-DE)", author: "Samael", licence: "CC BY-NC-SA", commit: "89c2e14", compat: "Verified", surveyStatus: "Survey 58/71 Clean · Drawn Whole", desc: "High-contrast console showcase icons with full-bleed fanart and clean gamelist strip.", variants: ["Carousel", "Grid"], colorSchemes: ["Obsidian", "Light"], preview: { bg: "#0E1320", accent: "#38BDF8", card: "#1A2338", style: "iconic" } },
    { id: "Linear", name: "Linear (ES-DE)", author: "anthonycaccese", licence: "MIT", commit: "a9120fc", compat: "Verified", surveyStatus: "Survey Clean · All Views Drawn", desc: "Streamlined single-axis horizontal system belt and bold geometric marquee headers.", variants: ["Horizontal Belt", "Grid"], colorSchemes: ["Midnight", "Cream"], preview: { bg: "#16161A", accent: "#F59E0B", card: "#24262E", style: "linear" } },
    { id: "Canvas", name: "Canvas (ES-DE)", author: "anthonycaccese", licence: "MIT", commit: "b7411c2", compat: "Verified", surveyStatus: "Survey Clean · All Views Drawn", desc: "Typography-driven minimalist exhibition layout centering box art over muted backdrops.", variants: ["Editorial", "Grid"], colorSchemes: ["Paper Light", "Charcoal"], preview: { bg: "#1F2024", accent: "#34D399", card: "#2C2E35", style: "artbook" } },
    { id: "Slate", name: "Slate (ES-DE)", author: "anthonycaccese", licence: "MIT", commit: "42ef89a", compat: "Verified", surveyStatus: "Survey Clean · Handheld Optimized", desc: "Clean 16:10-aware grid tiles with crisp rounded metadata cards built for SteamOS handhelds.", variants: ["Tiles", "Detailed List"], colorSchemes: ["Slate Dark", "Warm Stone"], preview: { bg: "#131722", accent: "#A78BFA", card: "#1E2436", style: "grid" } },
    { id: "Artflix", name: "Artflix Reimagined", author: "Luka", licence: "CC BY-NC-SA", commit: "d201c90", compat: "Compatible", surveyStatus: "Survey: Loads · Video Poster Notes", desc: "Streaming-inspired row carousels with hero synopsis banners and trailer autoplay.", variants: ["Rows", "Theater"], colorSchemes: ["Cinema Red", "Dark Slate"], preview: { bg: "#0D0D11", accent: "#E11D48", card: "#1D1D24", style: "eclipse" } },
    { id: "Nordic", name: "Nordic Clean", author: "nord-esde", licence: "CC0", commit: "1940ba1", compat: "Verified", surveyStatus: "Survey Clean · Public Domain", desc: "Calm Arctic blue-slate palette tuned for low visual fatigue during late-night play.", variants: ["Grid", "List"], colorSchemes: ["Polar Night", "Snow Storm"], preview: { bg: "#1D2430", accent: "#88C0D0", card: "#2E3440", style: "iconic" } },
    { id: "Catppuccin", name: "Catppuccin Mocha", author: "cat-esde", licence: "MIT", commit: "f038d11", compat: "Verified", surveyStatus: "Survey Clean · 4 Flavors", desc: "Soothing pastel Mocha & Latte palette schemes with clean box-art framing.", variants: ["Tiles", "Carousel"], colorSchemes: ["Mocha", "Latte", "Frappe"], preview: { bg: "#1E1E2E", accent: "#CBA6F7", card: "#313244", style: "artbook" } },
    { id: "Alekfull", name: "Alekfull NX", author: "fagnerpc", licence: "CC BY-NC-SA", commit: "62cc7a0", compat: "Experimental", surveyStatus: "Survey: Custom Font Scaling Note", desc: "Switch-style oversized horizontal box tiles with vibrant system gradients.", variants: ["NX Carousel", "Grid"], colorSchemes: ["Switch Dark", "Switch White"], preview: { bg: "#191B22", accent: "#EF4444", card: "#2A2D39", style: "linear" } }
  ];

  // Unrecognised / Extra Files in ROM dirs for Library Manager (library_eclipse.rs 5 finding kinds)
  const UNRECOGNISED_FILES = [
    { id: "unrec_1", name: "psx_bios_notes.txt", path: "~/Documents/Roms/psx/psx_bios_notes.txt", systemId: "psx", size: "12 KiB", sha1: "4a8e910b220c...", reason: "Text note inside ROM folder (ignored by game scanner)", kind: "unrecognised" },
    { id: "unrec_2", name: "Corrupt_Test_Dump.sfc", path: "~/Documents/Roms/snes/Corrupt_Test_Dump.sfc", systemId: "snes", size: "384 KiB", sha1: "001122334455...", reason: "Failed size check (truncated SNES header / missing ROM banks)", kind: "broken_size" },
    { id: "unrec_3", name: "Alundra_Bad_Sheet.chd", path: "~/Documents/Roms/psx/Alundra_Bad_Sheet.chd", systemId: "psx", size: "418 MiB", sha1: "89c0192fe11a...", reason: "CHD sector digest verification failed on track 2", kind: "broken_chd" }
  ];

  // Dynamic Scrape Match Picker builder (never hardcoded to Super Metroid!)
  function buildScrapeCandidates(game, query = "") {
    const baseTitle = (query && query.trim()) || (game ? game.title : "Game");
    const sysName = game ? game.console : "Super Nintendo";
    const year = game ? String(game.year) : "1995";
    const crc = game ? game.crc32 : "D63ED5F8";
    const ssNum = game ? (1200 + (parseInt(crc.slice(0, 4), 16) % 85000)) : 2419;
    return [
      { id: "match_1", title: `${baseTitle} (USA)`, system: sysName, year, region: "USA / World", idNum: `SS ${ssNum}`, confidence: `100% Hash Match (CRC 0x${crc})`, mediaCount: "11 / 11 Media" },
      { id: "match_2", title: `${baseTitle} (Europe) (En,Fr,De)`, system: sysName, year, region: "Europe", idNum: `SS ${ssNum + 1}`, confidence: "92% Title Match", mediaCount: "10 / 11 Media" },
      { id: "match_3", title: `${baseTitle} (Japan / Rev A)`, system: sysName, year, region: "Japan", idNum: `SS ${ssNum + 2}`, confidence: "84% Fuzzy Match", mediaCount: "9 / 11 Media" }
    ];
  }

  // Agnostic Cheat Search: Console Memory Spaces, Hardware Byte Order, Native Cheat Encoders & Live Game RAM Presets
  const CONSOLE_MEM_SPACES = {
    snes: {
      endian: "le", primaryCodec: "snes.par",
      spaces: [
        { name: "WRAM", base: 0x7E0000, simBase: 0x7E0000, size: 0x20000, simSize: 0x20000, sizeLabel: "128 KiB", primary: true },
        { name: "SRAM", base: 0x700000, simBase: 0x700000, size: 0x8000, simSize: 0x8000, sizeLabel: "32 KiB", primary: false }
      ]
    },
    nes: {
      endian: "le", primaryCodec: "nes.raw",
      spaces: [
        { name: "RAM", base: 0x0000, simBase: 0x0000, size: 0x0800, simSize: 0x0800, sizeLabel: "2 KiB", primary: true },
        { name: "WRAM", base: 0x6000, simBase: 0x6000, size: 0x2000, simSize: 0x2000, sizeLabel: "8 KiB", primary: false }
      ]
    },
    gb: {
      endian: "le", primaryCodec: "gb.gs",
      spaces: [
        { name: "WRAM", base: 0xC000, simBase: 0xC000, size: 0x2000, simSize: 0x2000, sizeLabel: "8 KiB", primary: true },
        { name: "HRAM", base: 0xFF80, simBase: 0xFF80, size: 0x0080, simSize: 0x0080, sizeLabel: "128 B", primary: false }
      ]
    },
    gbc: {
      endian: "le", primaryCodec: "gb.gs",
      spaces: [
        { name: "WRAM", base: 0xC000, simBase: 0xC000, size: 0x8000, simSize: 0x8000, sizeLabel: "32 KiB", primary: true }
      ]
    },
    sms: {
      endian: "le", primaryCodec: "sms.par",
      spaces: [
        { name: "RAM", base: 0xC000, simBase: 0xC000, size: 0x2000, simSize: 0x2000, sizeLabel: "8 KiB", primary: true }
      ]
    },
    sg1000: {
      endian: "le", primaryCodec: "sms.par",
      spaces: [
        { name: "RAM", base: 0xC000, simBase: 0xC000, size: 0x0400, simSize: 0x0400, sizeLabel: "1 KiB", primary: true }
      ]
    },
    psx: {
      endian: "le", primaryCodec: "psx.gs",
      spaces: [
        { name: "Main RAM", base: 0x80000000, simBase: 0x80090000, size: 0x200000, simSize: 0x20000, sizeLabel: "2 MiB", primary: true },
        { name: "Scratchpad", base: 0x1F800000, simBase: 0x1F800000, size: 0x0400, simSize: 0x0400, sizeLabel: "1 KiB", primary: false }
      ]
    },
    ps2: {
      endian: "le", primaryCodec: "raw.ram",
      spaces: [
        { name: "EE Memory", base: 0x00100000, simBase: 0x00100000, size: 0x2000000, simSize: 0x20000, sizeLabel: "32 MiB", primary: true },
        { name: "IOP RAM", base: 0x1C000000, simBase: 0x1C000000, size: 0x200000, simSize: 0x8000, sizeLabel: "2 MiB", primary: false }
      ]
    },
    dreamcast: {
      endian: "le", primaryCodec: "raw.ram",
      spaces: [
        { name: "Main RAM", base: 0x8C000000, simBase: 0x8C080000, size: 0x1000000, simSize: 0x20000, sizeLabel: "16 MiB", primary: true }
      ]
    },
    md: {
      endian: "be", primaryCodec: "md.ar",
      spaces: [
        { name: "68k RAM", base: 0xFF0000, simBase: 0xFF0000, size: 0x10000, simSize: 0x10000, sizeLabel: "64 KiB", primary: true }
      ]
    },
    mcd: {
      endian: "be", primaryCodec: "raw.ram",
      spaces: [
        { name: "Word RAM", base: 0x200000, simBase: 0x200000, size: 0x40000, simSize: 0x20000, sizeLabel: "256 KiB", primary: true },
        { name: "Prg RAM", base: 0x000000, simBase: 0x000000, size: 0x80000, simSize: 0x10000, sizeLabel: "512 KiB", primary: false }
      ]
    },
    "32x": {
      endian: "be", primaryCodec: "raw.ram",
      spaces: [
        { name: "SDRAM", base: 0x06000000, simBase: 0x06000000, size: 0x40000, simSize: 0x20000, sizeLabel: "256 KiB", primary: true }
      ]
    },
    n64: {
      endian: "be", primaryCodec: "n64.gs",
      spaces: [
        { name: "RDRAM", base: 0x80000000, simBase: 0x80110000, size: 0x400000, simSize: 0x20000, sizeLabel: "4 MiB", primary: true }
      ]
    },
    saturn: {
      endian: "be", primaryCodec: "raw.ram",
      spaces: [
        { name: "Work RAM High", base: 0x06000000, simBase: 0x06080000, size: 0x100000, simSize: 0x20000, sizeLabel: "1 MiB", primary: true },
        { name: "Work RAM Low", base: 0x00200000, simBase: 0x00200000, size: 0x100000, simSize: 0x10000, sizeLabel: "1 MiB", primary: false }
      ]
    }
  };

  function encodeRamCheat(systemId, addr, rawVal, width = 2, valType = "unsigned") {
    const meta = CONSOLE_MEM_SPACES[systemId] || CONSOLE_MEM_SPACES.snes;
    const isBe = meta.endian === "be";
    const bytes = [];
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    if (valType === "float" && width === 4) {
      dv.setFloat32(0, Number(rawVal) || 0, !isBe);
    } else if (width === 1) {
      dv.setUint8(0, (Number(rawVal) || 0) & 0xFF);
    } else if (width === 2) {
      dv.setUint16(0, (Number(rawVal) || 0) & 0xFFFF, !isBe);
    } else {
      dv.setUint32(0, (Number(rawVal) || 0) >>> 0, !isBe);
    }
    for (let i = 0; i < width; i++) bytes.push(dv.getUint8(i));
    const h = (n, len) => (n >>> 0).toString(16).toUpperCase().padStart(len, "0");

    if (systemId === "snes") {
      const lines = bytes.map((b, i) => `${h((addr + i) & 0xFFFFFF, 6)}${h(b, 2)}`);
      return { codec: "snes.par", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "SNES Pro Action Replay (encode_ram)" };
    }
    if (systemId === "md") {
      if (width === 1) {
        return { codec: "md.ar", effect: "RAM Write", code: `${h(addr & 0xFFFFFF, 6)}:00${h(bytes[0], 2)}`, supported: true, note: "Genesis Action Replay (8-bit)" };
      }
      const lines = [];
      for (let i = 0; i < width; i += 2) {
        const wv = ((bytes[i] || 0) << 8) | (bytes[i + 1] || 0);
        lines.push(`${h((addr + i) & 0xFFFFFF, 6)}:${h(wv, 4)}`);
      }
      return { codec: "md.ar", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "Genesis Action Replay (16-bit BE)" };
    }
    if (systemId === "n64") {
      if (width === 1) {
        return { codec: "n64.gs", effect: "RAM Write", code: `80${h(addr & 0xFFFFFF, 6)} 00${h(bytes[0], 2)}`, supported: true, note: "N64 GameShark 8-bit constant write" };
      }
      const lines = [];
      for (let i = 0; i < width; i += 2) {
        const wv = ((bytes[i] || 0) << 8) | (bytes[i + 1] || 0);
        lines.push(`81${h((addr + i) & 0xFFFFFF, 6)} ${h(wv, 4)}`);
      }
      return { codec: "n64.gs", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "N64 GameShark 16-bit constant write" };
    }
    if (systemId === "psx") {
      if (width === 1) {
        return { codec: "psx.gs", effect: "RAM Write", code: `30${h(addr & 0xFFFFFF, 6)} 00${h(bytes[0], 2)}`, supported: true, note: "PS1 GameShark 8-bit write" };
      }
      const lines = [];
      for (let i = 0; i < width; i += 2) {
        const wv = (bytes[i] || 0) | ((bytes[i + 1] || 0) << 8);
        lines.push(`80${h((addr + i) & 0xFFFFFF, 6)} ${h(wv, 4)}`);
      }
      return { codec: "psx.gs", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "PS1 GameShark 16-bit LE write" };
    }
    if (systemId === "gb" || systemId === "gbc") {
      const lines = bytes.map((b, i) => {
        const a = (addr + i) & 0xFFFF;
        const lo = a & 0xFF;
        const hi = (a >> 8) & 0xFF;
        return `01${h(b, 2)}${h(lo, 2)}${h(hi, 2)}`;
      });
      return { codec: "gb.gs", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "Game Boy GameShark WRAM patch" };
    }
    if (systemId === "sms" || systemId === "sg1000") {
      const lines = bytes.map((b, i) => `00${h((addr + i) & 0xFFFF, 4)}:${h(b, 2)}`);
      return { codec: "sms.par", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "Master System / SG-1000 PAR" };
    }
    if (systemId === "nes") {
      const lines = bytes.map((b, i) => `${h((addr + i) & 0xFFFF, 4)}:${h(b, 2)}`);
      return { codec: "nes.raw", effect: "RAM Write", code: lines.join("\n"), supported: true, note: "NES Raw RAM Write" };
    }
    const rawHex = bytes.map(b => h(b, 2)).join("");
    return { codec: "Raw RAM Write", effect: "RAM Write", code: `0x${h(addr, 8)}:${rawHex}`, supported: false, note: "Direct CPU bus freeze (no native GameShark format yet)" };
  }

  // Per-game realistic runtime memory variables (mutated on play / Advance +2s Play)
  const CHEAT_SEARCH_PRESETS = {
    super_metroid: {
      space: "WRAM",
      ptrBaseOffset: 0x0180,
      ptrTargetAddr: 0x7E09C2,
      vars: [
        { key: "hp", label: "Samus Energy", addr: 0x7E09C2, width: 2, type: "unsigned", init: 99, min: 15, max: 199, behavior: "dec_damage", deltaStep: -15, writePc: "0x8291A4", hint: "True Energy RAM" },
        { key: "maxhp", label: "Max Energy Tank", addr: 0x7E09C4, width: 2, type: "unsigned", init: 99, behavior: "static", writePc: "0x828410", hint: "Max Energy" },
        { key: "missiles", label: "Missiles", addr: 0x7E09C6, width: 2, type: "unsigned", init: 25, min: 4, max: 50, behavior: "dec_ammo", deltaStep: -2, writePc: "0x90BEC2", hint: "Secondary Ammo" },
        { key: "supers", label: "Super Missiles", addr: 0x7E09CA, width: 2, type: "unsigned", init: 5, min: 0, max: 15, behavior: "static", writePc: "0x90BEF0", hint: "Static until fired" },
        { key: "reserve", label: "Reserve Energy", addr: 0x7E09D6, width: 2, type: "unsigned", init: 100, behavior: "static", writePc: "0x828508", hint: "Backup Reserve" },
        { key: "hud_copy", label: "HUD Energy Display", addr: 0x7E0A04, width: 2, type: "unsigned", init: 99, behavior: "mirror_hp", writePc: "0x809BF2", hint: "HUD Copy Only" },
        { key: "timer", label: "Game Frame Counter", addr: 0x7E05B6, width: 2, type: "unsigned", init: 1420, behavior: "inc_timer", deltaStep: 120, writePc: "0x808024", hint: "60Hz Frame Tick" },
        { key: "invuln", label: "Invuln Frames", addr: 0x7E18A8, width: 2, type: "unsigned", init: 60, min: 0, max: 60, behavior: "dec_cycle", deltaStep: -12, writePc: "0xA09B18", hint: "Cooldown Timer" },
        { key: "pos_x", label: "Samus X Coord", addr: 0x7E0AF6, width: 2, type: "unsigned", init: 412, behavior: "oscillate", deltaStep: 18, writePc: "0x909440", hint: "Horizontal World X" }
      ]
    },
    chrono_trigger: {
      space: "WRAM",
      ptrBaseOffset: 0x0240,
      ptrTargetAddr: 0x7E2C20,
      vars: [
        { key: "hp", label: "Crono Current HP", addr: 0x7E2C20, width: 2, type: "unsigned", init: 148, min: 20, max: 999, behavior: "dec_damage", deltaStep: -19, writePc: "0xC14492", hint: "Party Slot 1 HP" },
        { key: "maxhp", label: "Crono Max HP", addr: 0x7E2C22, width: 2, type: "unsigned", init: 148, behavior: "static", writePc: "0xC11044", hint: "Max HP" },
        { key: "mp", label: "Crono Current MP", addr: 0x7E2C24, width: 2, type: "unsigned", init: 24, min: 2, max: 99, behavior: "dec_ammo", deltaStep: -4, writePc: "0xC14A10", hint: "Party Slot 1 MP" },
        { key: "gold", label: "Party Gold (G)", addr: 0x7E2C50, width: 4, type: "unsigned", init: 4850, behavior: "inc_score", deltaStep: 250, writePc: "0xC28B04", hint: "32-bit Gold Counter" },
        { key: "atb", label: "Active Time Bar", addr: 0x7E2C80, width: 2, type: "unsigned", init: 32, behavior: "inc_timer", deltaStep: 28, writePc: "0xC12910", hint: "Battle Turn Gauge" },
        { key: "hud_copy", label: "Battle HUD HP Copy", addr: 0x7E2C90, width: 2, type: "unsigned", init: 148, behavior: "mirror_hp", writePc: "0xC1F100", hint: "UI Display Copy" },
        { key: "steps", label: "Field Step Counter", addr: 0x7E0408, width: 2, type: "unsigned", init: 810, behavior: "oscillate", deltaStep: 9, writePc: "0xC03212", hint: "Encounter RNG Driver" }
      ]
    },
    ocarina_of_time: {
      space: "RDRAM",
      ptrBaseOffset: 0x0400,
      ptrTargetAddr: 0x8011A600,
      vars: [
        { key: "hp", label: "Link Health (Half-Hearts)", addr: 0x8011A600, width: 2, type: "unsigned", init: 96, min: 8, max: 320, behavior: "dec_damage", deltaStep: -16, writePc: "0x800841C8", hint: "Six Hearts = 96" },
        { key: "maxhp", label: "Link Max Health", addr: 0x8011A5FE, width: 2, type: "unsigned", init: 96, behavior: "static", writePc: "0x80081004", hint: "Heart Containers" },
        { key: "rupees", label: "Rupee Count", addr: 0x8011A604, width: 2, type: "unsigned", init: 120, behavior: "inc_score", deltaStep: 15, writePc: "0x800712B0", hint: "Wallet Balance" },
        { key: "arrows", label: "Fairy Bow Arrows", addr: 0x8011A642, width: 1, type: "unsigned", init: 30, min: 3, max: 50, behavior: "dec_ammo", deltaStep: -3, writePc: "0x80091420", hint: "8-bit Quiver" },
        { key: "speed_f", label: "Link Forward Speed (f32)", addr: 0x8011A610, width: 4, type: "float", init: 7.5, min: 0.0, max: 28.0, behavior: "oscillate_float", deltaStep: 2.25, writePc: "0x8038E414", hint: "IEEE-754 BE Float" },
        { key: "hud_copy", label: "HUD Rupee Mirror", addr: 0x8011A680, width: 2, type: "unsigned", init: 96, behavior: "mirror_hp", writePc: "0x8006C940", hint: "HUD Copy Only" },
        { key: "timer_f", label: "Daylight Float Timer", addr: 0x8011A618, width: 4, type: "float", init: 120.5, behavior: "inc_float", deltaStep: 1.75, writePc: "0x8006A110", hint: "Elapsed Sky Clock" }
      ]
    },
    sonic_2: {
      space: "68k RAM",
      ptrBaseOffset: 0x0300,
      ptrTargetAddr: 0xFFFE20,
      vars: [
        { key: "rings", label: "Ring Counter", addr: 0xFFFE20, width: 2, type: "unsigned", init: 42, min: 0, max: 999, behavior: "dec_damage", deltaStep: -11, writePc: "0x01A2E4", hint: "68k BE Ring Count" },
        { key: "lives", label: "Sonic Lives", addr: 0xFFFE12, width: 1, type: "unsigned", init: 3, min: 1, max: 99, behavior: "static", writePc: "0x019F08", hint: "8-bit Lives" },
        { key: "score", label: "Stage Score", addr: 0xFFFE26, width: 4, type: "unsigned", init: 14500, behavior: "inc_score", deltaStep: 500, writePc: "0x01A940", hint: "32-bit Score" },
        { key: "invuln", label: "Shield Invincibility Timer", addr: 0xFFFE2C, width: 2, type: "unsigned", init: 48, min: 0, max: 60, behavior: "dec_ammo", deltaStep: -6, writePc: "0x01B404", hint: "Frames Remaining" },
        { key: "hud_copy", label: "HUD Ring Display Copy", addr: 0xFFFE50, width: 2, type: "unsigned", init: 42, behavior: "mirror_hp", writePc: "0x01C822", hint: "HUD Copy Only" }
      ]
    },
    castlevania_sotn: {
      space: "Main RAM",
      ptrBaseOffset: 0x0200,
      ptrTargetAddr: 0x80097BA0,
      vars: [
        { key: "hp", label: "Alucard HP", addr: 0x80097BA0, width: 2, type: "unsigned", init: 110, min: 10, max: 999, behavior: "dec_damage", deltaStep: -14, writePc: "0x800F4820", hint: "Current HP (LE)" },
        { key: "mp", label: "Alucard MP", addr: 0x80097BB0, width: 2, type: "unsigned", init: 80, min: 4, max: 999, behavior: "dec_ammo", deltaStep: -8, writePc: "0x800F4B10", hint: "Magic Points" },
        { key: "hearts", label: "Subweapon Hearts", addr: 0x80097BA8, width: 2, type: "unsigned", init: 45, min: 1, max: 999, behavior: "dec_ammo", deltaStep: -3, writePc: "0x80102A44", hint: "Heart Counter" },
        { key: "gold", label: "Gold Coins", addr: 0x80097BF0, width: 4, type: "unsigned", init: 3200, behavior: "inc_score", deltaStep: 100, writePc: "0x8010E220", hint: "32-bit Gold" },
        { key: "hud_copy", label: "HUD HP Copy", addr: 0x80097C10, width: 2, type: "unsigned", init: 110, behavior: "mirror_hp", writePc: "0x800E9C10", hint: "Display Copy" }
      ]
    },
    panzer_dragoon_saga: {
      space: "Work RAM High",
      ptrBaseOffset: 0x0380,
      ptrTargetAddr: 0x06081200,
      vars: [
        { key: "hp", label: "Dragon HP", addr: 0x06081200, width: 2, type: "unsigned", init: 240, min: 25, max: 999, behavior: "dec_damage", deltaStep: -18, writePc: "0x06024A10", hint: "BE Combat HP" },
        { key: "bp", label: "Berserk Points", addr: 0x06081204, width: 2, type: "unsigned", init: 40, min: 0, max: 120, behavior: "dec_ammo", deltaStep: -5, writePc: "0x06024C88", hint: "BP Meter" },
        { key: "dyne", label: "Dyne Currency", addr: 0x06081210, width: 4, type: "unsigned", init: 1850, behavior: "inc_score", deltaStep: 120, writePc: "0x06031900", hint: "32-bit BE Money" },
        { key: "hud_copy", label: "Battle Gauge Mirror", addr: 0x06081240, width: 2, type: "unsigned", init: 240, behavior: "mirror_hp", writePc: "0x06019804", hint: "HUD Copy Only" }
      ]
    }
  };

  function getCheatSearchBlueprint(systemId, gameId) {
    if (CHEAT_SEARCH_PRESETS[gameId]) return CHEAT_SEARCH_PRESETS[gameId];
    const meta = CONSOLE_MEM_SPACES[systemId] || CONSOLE_MEM_SPACES.snes;
    const sp = meta.spaces.find(s => s.primary) || meta.spaces[0];
    const b = sp.simBase;
    const is32 = sp.size >= 0x40000;
    const hpAddr = b + 0x0420;
    const vars = [
      { key: "hp", label: "Player Health", addr: hpAddr, width: 2, type: "unsigned", init: 100, min: 10, max: 999, behavior: "dec_damage", deltaStep: -12, writePc: is32 ? "0x8004A12C" : "0x8091A4", hint: "True HP Address" },
      { key: "maxhp", label: "Max Health", addr: b + 0x0422, width: 2, type: "unsigned", init: 100, behavior: "static", writePc: is32 ? "0x80041008" : "0x808200", hint: "Cap Value" },
      { key: "ammo", label: "Ammo / Mana", addr: b + 0x0424, width: 2, type: "unsigned", init: 30, min: 2, max: 99, behavior: "dec_ammo", deltaStep: -3, writePc: is32 ? "0x8005B210" : "0x814C10", hint: "Resource Pool" },
      { key: "score", label: "Score / Currency", addr: b + 0x0430, width: is32 ? 4 : 2, type: "unsigned", init: 1250, behavior: "inc_score", deltaStep: 100, writePc: is32 ? "0x80062840" : "0x821400", hint: "Counter" },
      { key: "hud_copy", label: "HUD Display Copy", addr: b + 0x0460, width: 2, type: "unsigned", init: 100, behavior: "mirror_hp", writePc: is32 ? "0x8003C914" : "0x809BF0", hint: "HUD Copy Only" },
      { key: "timer", label: "Elapsed Timer", addr: b + 0x0470, width: is32 ? 4 : 2, type: is32 ? "float" : "unsigned", init: is32 ? 45.5 : 300, behavior: is32 ? "inc_float" : "inc_timer", deltaStep: is32 ? 2.0 : 120, writePc: is32 ? "0x80028400" : "0x808020", hint: is32 ? "IEEE-754 Float" : "Frame Timer" }
    ];
    return { space: sp.name, ptrBaseOffset: 0x0180, ptrTargetAddr: hpAddr, vars };
  }

  const MANUAL_PAGES = [
    { page: 1, heading: "FRONT COVER · INSTRUCTION BOOKLET", body: "Official Printed Instruction Booklet. Read system safety precautions carefully before inserting software media.", diagram: "COVER" },
    { page: 2, heading: "PROLOGUE · WORLD & STORY", body: "Opening scenario briefing, main cast profiles, and chapter setup straight from the original boxed manual.", diagram: "STORY" },
    { page: 3, heading: "CONTROLLER LAYOUT & ACTIONS", body: "Complete control chart mapping D-Pad movement, face actions, shoulder buttons, and Start/Select menu navigation.", diagram: "CONTROLS" },
    { page: 4, heading: "ITEMS, STATUS & TECHNIQUES", body: "Inventory icons, equip screens, special gauges, and status conditions explained with illustrated callouts.", diagram: "ITEMS" },
    { page: 5, heading: "SAVING, OPTIONS & MAPS", body: "How battery SRAM / memory cards persist progress, plus quick-start stage layout and tactical notes.", diagram: "MAP" }
  ];

  return {
    PLANETS,
    SYSTEMS,
    GAMES,
    EDIT_FIELDS,
    CONTROLLER_ICONS,
    MEDIA_KINDS,
    SORT_OPTIONS,
    DEFAULT_SETTINGS,
    SETTING_DEFS,
    DEFAULT_HOTKEYS,
    CONTROLLER_LAYOUTS,
    DEFAULT_PLAYER_SLOTS,
    DEFAULT_PROFILES,
    COLLECTIONS,
    SHADERS,
    CHEAT_CODECS,
    CHEAT_DB_DEFAULTS,
    LIBRETRO_CHT_CATALOG,
    CONSOLE_MEM_SPACES,
    encodeRamCheat,
    CHEAT_SEARCH_PRESETS,
    getCheatSearchBlueprint,
    MEMORY_CARDS,
    THEMES,
    THEME_CATALOG,
    UNRECOGNISED_FILES,
    buildScrapeCandidates,
    MANUAL_PAGES
  };
})();
