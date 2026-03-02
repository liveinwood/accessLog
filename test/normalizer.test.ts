import { describe, it, expect } from 'vitest';
import { normalizeUri } from '../src/normalizer';

describe('normalizeUri', () => {
  describe('クエリパラメータなし', () => {
    it('クエリなしURIはそのまま返す', () => {
      expect(normalizeUri('/aaa/bbb/ccc/')).toBe('/aaa/bbb/ccc/');
    });

    it('末尾スラッシュありはスラッシュなしに変換して返す', () => {
      expect(normalizeUri('/aaa/bbb/ccc/')).toBe('/aaa/bbb/ccc');
    });

    it('拡張子ありもそのまま返す', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php')).toBe('/aaa/bbb/ccc.php');
    });
  });

  describe('クエリパラメータあり', () => {
    it('パラメータが1つの場合、値を削除して返す', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10')).toBe('/aaa/bbb/ccc.php?x');
    });

    it('パラメータが複数で順序が同じ場合、値を削除して返す', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')).toBe(
        '/aaa/bbb/ccc.php?x&y'
      );
    });

    it('パラメータの順序が異なる場合、アルファベット順に並び替える', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?y=20&x=10')).toBe(
        '/aaa/bbb/ccc.php?x&y'
      );
    });

    it('パラメータの値が異なっても同じ正規化結果になる', () => {
      const a = normalizeUri('/aaa/bbb/ccc.php?x=a&y=b');
      const b = normalizeUri('/aaa/bbb/ccc.php?y=c&x=d');
      expect(a).toBe(b);
    });

    it('パラメータの順序が異なっても同じ正規化結果になる', () => {
      const a = normalizeUri('/aaa/bbb/ccc.php?x=10&y=20');
      const b = normalizeUri('/aaa/bbb/ccc.php?y=10&x=20');
      expect(a).toBe(b);
    });
  });

  describe('requirement.md の同値性テーブル', () => {
    it('/aaa/bbb/ccc/ と /aaa/bbb/ccc/ は同値', () => {
      expect(normalizeUri('/aaa/bbb/ccc/')).toBe(normalizeUri('/aaa/bbb/ccc/'));
    });

    it('/aaa/bbb/ccc.php?x=10&y=20 と /aaa/bbb/ccc.php?x=10&y=20 は同値', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')).toBe(
        normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')
      );
    });

    it('/aaa/bbb/ccc.php?x=a&y=b と /aaa/bbb/ccc.php?y=c&x=d は同値', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=a&y=b')).toBe(
        normalizeUri('/aaa/bbb/ccc.php?y=c&x=d')
      );
    });

    it('/aaa/bbb/ccc.php?x=10&y=20 と /aaa/bbb/ccc.php?y=10&x=20 は同値', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')).toBe(
        normalizeUri('/aaa/bbb/ccc.php?y=10&x=20')
      );
    });

    it('/aaa/bbb/ccc.php?x=10&y=20 と /aaa/bbb/ccc.php?x=10 は同値でない（パラメータ数が違う）', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')).not.toBe(
        normalizeUri('/aaa/bbb/ccc.php?x=10')
      );
    });

    it('/aaa/bbb/ccc.php?x=10&y=20 と /aaa/bbb/ccc.php?x=10&z=20 は同値でない（パラメータ名が違う）', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')).not.toBe(
        normalizeUri('/aaa/bbb/ccc.php?x=10&z=20')
      );
    });

    it('/aaa/bbb/ccc.php?x=10&y=20 と /aaa/bbb/ddd.php?x=10&y=20 は同値でない（パスが違う）', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?x=10&y=20')).not.toBe(
        normalizeUri('/aaa/bbb/ddd.php?x=10&y=20')
      );
    });
  });

  describe('エッジケース', () => {
    it('? のみ（クエリ文字列が空）', () => {
      expect(normalizeUri('/aaa/bbb/ccc.php?')).toBe('/aaa/bbb/ccc.php?');
    });

    it('3つ以上のパラメータもアルファベット順になる', () => {
      expect(normalizeUri('/path?c=3&a=1&b=2')).toBe('/path?a&b&c');
    });

    it('/ はそのまま返す', () => {
      expect(normalizeUri('/')).toBe('/');
    });
  });
});
