import { check } from './workflow.mjs'
const fileTypes = {
  'application/pdf': { extension: /\.pdf$/i, magic: Buffer.from('%PDF-') },
  'image/png': { extension: /\.png$/i, magic: Buffer.from('89504e470d0a1a0a', 'hex') },
  'image/jpeg': { extension: /\.jpe?g$/i, magic: Buffer.from('ffd8ff', 'hex') },
}

export function decodeUpload({ name, data }) {
  check(typeof name === 'string' && name.trim() && name.isWellFormed() && name.length <= 255 &&
    !/[\p{Cc}\p{Cf}\\/:<>|"?*]/u.test(name.normalize('NFKC')) &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])\s*\./i.test(name.normalize('NFKC').trim()), 'Invalid file name.')
  const prefix = typeof data === 'string' && /^data:(application\/pdf|image\/png|image\/jpeg);base64,/.exec(data)
  check(prefix, 'Attach a PDF, JPG or PNG file.')
  const mime = prefix[1]
  const { extension, magic } = fileTypes[mime]
  const base64 = data.slice(prefix[0].length)
  const bytes = Buffer.from(base64, 'base64')
  check(bytes.length <= 3 * 1024 * 1024, 'Files must be 3 MB or smaller.', 413)
  check(bytes.toString('base64') === base64 && bytes.subarray(0, magic.length).equals(magic) && extension.test(name),
    'The attachment is invalid or its extension does not match the file contents.')
  return { name, mime, bytes }
}


