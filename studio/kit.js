// BEGIN Kotone single-voice kit
(function (root) {
  'use strict';
  // kit.py supplies a ZIP32 archive with fixed paths, no comment and no user data.
  const source = '%kit_zip%';

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  root.kotoneKit = async function (customHeader) {
    if (typeof customHeader !== 'string' || !customHeader.includes('#define KOTONE_OVERRIDE 1\n')) {
      throw Error('1人分の声データを作成できませんでした。');
    }
    const zip = Uint8Array.from(atob(source), c => c.charCodeAt(0));
    const footer = new DataView(zip.buffer, zip.length - 22);
    const count = footer.getUint16(10, true);
    const central = footer.getUint32(16, true);
    const size = footer.getUint32(12, true);
    if (footer.getUint32(0, true) !== 0x06054b50 || central + size !== zip.length - 22) {
      throw Error('組み込み用キットのデータが壊れています。');
    }
    const encoder = new TextEncoder();
    const name = encoder.encode('cpp/KotoneVoice.h');
    const data = encoder.encode(customHeader);
    const crc = crc32(data);

    // Insert one uncompressed entry before the old central directory. All
    // existing local offsets and compressed source bytes remain unchanged.
    function record(directory) {
      const len = directory ? 46 : 30;
      const bytes = new Uint8Array(len + name.length);
      const view = new DataView(bytes.buffer);
      const shift = directory ? 2 : 0;
      view.setUint32(0, directory ? 0x02014b50 : 0x04034b50, true);
      if (directory) {
        view.setUint16(4, 0x0314, true);             // Unix, ZIP 2.0
        view.setUint32(38, 0o100644 << 16, true);   // regular file
        view.setUint32(42, central, true);
      }
      view.setUint16(4 + shift, 20, true);
      view.setUint16(12 + shift, 33, true);         // DOS date 1980-01-01
      view.setUint32(14 + shift, crc, true);
      view.setUint32(18 + shift, data.length, true);
      view.setUint32(22 + shift, data.length, true);
      view.setUint16(26 + shift, name.length, true);
      bytes.set(name, len);
      return bytes;
    }
    const local = record(false);
    const directory = record(true);
    footer.setUint16(8, count + 1, true);
    footer.setUint16(10, count + 1, true);
    footer.setUint32(12, size + directory.length, true);
    footer.setUint32(16, central + local.length + data.length, true);
    return new Blob([
      zip.subarray(0, central), local, data,
      zip.subarray(central, zip.length - 22), directory, footer
    ], {type: 'application/zip'});
  };
})(window);
// END Kotone single-voice kit
