"""Draw the app icons (a simple robot car) without external libraries."""
import struct
import zlib

BG = (29, 35, 48)
BODY = (240, 163, 10)
DARK = (29, 35, 48)
WHITE = (242, 244, 248)


def shapes(x, y):
    """Return the colour of the icon at normalised coordinates (0..1)."""
    # wheels
    for cx in (0.30, 0.70):
        if (x - cx) ** 2 + (y - 0.70) ** 2 < 0.11 ** 2:
            if (x - cx) ** 2 + (y - 0.70) ** 2 < 0.045 ** 2:
                return WHITE
            return DARK if (x - cx) ** 2 + (y - 0.70) ** 2 < 0.10 ** 2 else WHITE
    # body
    if 0.16 < x < 0.84 and 0.40 < y < 0.66:
        return BODY
    # head (micro:bit)
    if 0.30 < x < 0.70 and 0.22 < y < 0.42:
        # eyes
        for cx in (0.42, 0.58):
            if (x - cx) ** 2 + (y - 0.32) ** 2 < 0.035 ** 2:
                return DARK
        return WHITE
    # antenna
    if abs(x - 0.5) < 0.012 and 0.14 < y < 0.22:
        return WHITE
    if (x - 0.5) ** 2 + (y - 0.13) ** 2 < 0.025 ** 2:
        return BODY
    return BG


def png(size, path):
    rows = []
    for j in range(size):
        row = bytearray([0])
        for i in range(size):
            row += bytes(shapes((i + 0.5) / size, (j + 0.5) / size))
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)))
        f.write(chunk(b"IDAT", raw))
        f.write(chunk(b"IEND", b""))


if __name__ == "__main__":
    png(192, "icon-192.png")
    png(512, "icon-512.png")
