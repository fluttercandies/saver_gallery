/**
 * Filename helpers that split on the last '.' only.
 * HarmonyOS-free so the same functions can run in host unit tests.
 */

export class FileNameUtil {
  static SUFFIX_DLP = 'DLP'

  /**
   * Basename: everything before the last '.'.
   * Returns '' when the name is empty or has no '.'.
   */
  static getFileName(fileName: string): string {
    if (!fileName || fileName.length === 0) {
      return ''
    }

    const lastDot = fileName.lastIndexOf('.')
    if (lastDot < 0) {
      return ''
    }

    return fileName.substring(0, lastDot)
  }

  /**
   * Suffix: last segment, uppercased.
   * For *.ext.DLP encrypted files, returns EXT (empty when the name is only *.DLP).
   */
  static getFileSuffix(fileName: string): string {
    if (!fileName || fileName.length === 0) {
      return ''
    }

    const lastDot = fileName.lastIndexOf('.')
    if (lastDot < 0 || lastDot === fileName.length - 1) {
      return ''
    }

    let suffix = fileName.substring(lastDot + 1).toUpperCase()
    // 判断DLP加密文件
    if (suffix === FileNameUtil.SUFFIX_DLP) {
      const innerName = fileName.substring(0, lastDot)
      const innerDot = innerName.lastIndexOf('.')
      if (innerDot < 0 || innerDot === innerName.length - 1) {
        return ''
      }
      suffix = innerName.substring(innerDot + 1).toUpperCase()
    }
    return suffix
  }
}

export default FileNameUtil
