import { describe, expect, it } from 'vitest';
import { Interpreter } from '../../src/runtime/interpreter';
import { parse } from '../../src/parser/parser';
import { fail, failCode, lines, run } from '../helpers';

describe('built-in functions', () => {
  it('দৈৰ্ঘ্য — length of text and lists', () => {
    expect(lines('কোৱা(দৈৰ্ঘ্য("অসম"))\nকোৱা(দৈৰ্ঘ্য([]))\nকোৱা(দৈৰ্ঘ্য(""))')).toEqual(['৩', '০', '০']);
    const d = fail('দৈৰ্ঘ্য(৫)').diagnostic;
    expect(d.code).toBe('R014');
    expect(d.params).toMatchObject({ expected: ['string', 'list'], got: 'number', position: 1 });
  });

  it('প্ৰকাৰ — type names', () => {
    expect(
      run('কোৱা(প্ৰকাৰ(১), প্ৰকাৰ("ক"), প্ৰকাৰ(সঁচা), প্ৰকাৰ(খালী), প্ৰকাৰ([]), প্ৰকাৰ(প্ৰকাৰ))'),
    ).toBe('সংখ্যা পাঠ সঁচা-মিছা খালী তালিকা ফাংচন\n');
  });

  it('পাঠ and সংখ্যা — conversions', () => {
    expect(
      lines('কোৱা(পাঠ(১২) + "৩")\nকোৱা(সংখ্যা(" ৭ ") * ২)\nকোৱা(সংখ্যা(৫))\nকোৱা(সংখ্যা("১২ক"))'),
    ).toEqual(['১২৩', '১৪', '৫', 'খালী']);
    expect(failCode('সংখ্যা(সঁচা)')).toBe('R014');
  });

  it('পূৰ্ণাংক — truncates toward zero', () => {
    expect(run('কোৱা(পূৰ্ণাংক(৭.৯), পূৰ্ণাংক(-৭.৯), পূৰ্ণাংক(-০.৫))')).toBe('৭ -৭ ০\n');
  });

  it('পৰমমান, আসন্ন, সৰ্বোচ্চ, সৰ্বনিম্ন — maths helpers', () => {
    expect(run('কোৱা(পৰমমান(-১২.৫), পৰমমান(০), পৰমমান(-০))')).toBe('১২.৫ ০ ০\n');
    expect(run('কোৱা(আসন্ন(২.৫), আসন্ন(২.৪), আসন্ন(-০.৫), আসন্ন(-২.৬))')).toBe('৩ ২ ০ -৩\n');
    expect(run('কোৱা(সৰ্বোচ্চ(৩, ৯, ১, ৭), সৰ্বনিম্ন(৩, ৯, ১, -৪))')).toBe('৯ -৪\n');
    expect(failCode('পৰমমান("ক")')).toBe('R014');
    expect(failCode('আসন্ন(সঁচা)')).toBe('R014');
    expect(failCode('সৰ্বোচ্চ(১)')).toBe('R006');
    expect(failCode('সৰ্বনিম্ন(১, "২")')).toBe('R014');
  });

  it('সংযোজন — requires a list', () => {
    expect(failCode('সংযোজন("ক", ১)')).toBe('R014');
  });

  it('আঁতৰোৱা — removes and returns last element or element at index', () => {
    expect(
      run(
        'ধৰা ল = [১০, ২০, ৩০, ৪০]\nকোৱা(আঁতৰোৱা(ল), ল)\nকোৱা(আঁতৰোৱা(ল, ১), ল)\nকোৱা(আঁতৰোৱা(ল, ০), ল)',
      ),
    ).toBe('৪০ [১০, ২০, ৩০]\n২০ [১০, ৩০]\n১০ [৩০]\n');
    expect(failCode('আঁতৰোৱা([])')).toBe('R023');
    expect(failCode('আঁতৰোৱা([], ০)')).toBe('R023');
    expect(failCode('আঁতৰোৱা([১, ২], ২)')).toBe('R010');
    expect(failCode('আঁতৰোৱা([১, ২], -১)')).toBe('R010');
    expect(failCode('আঁতৰোৱা([১, ২], ০.৫)')).toBe('R011');
    expect(failCode('আঁতৰোৱা("অসম")')).toBe('R014');
  });

  it('বিভাজন, যোৰা, আছে — text helpers respect grapheme clusters', () => {
    expect(run('কোৱা(বিভাজন("আম, কল, লিচু", ", "))')).toBe('["আম", "কল", "লিচু"]\n');
    expect(run('কোৱা(বিভাজন("ক্ষৰ", ""))')).toEqual('["ক্ষ", "ৰ"]\n');
    expect(run('কোৱা(বিভাজন("কাম", "ক"), বিভাজন("অক্ষৰ", "ক্ষ"))')).toBe('["কাম"] ["অ", "ৰ"]\n');
    expect(run('কোৱা(যোৰা(["অসম", "গুৱাহাটী"], " — "), যোৰা([], ","))')).toBe('অসম — গুৱাহাটী \n');
    expect(run('কোৱা(যোৰা(["কে", "া"], ""))')).toBe('কো\n');
    expect(
      run(
        'কোৱা(আছে("নমস্কাৰ অসম", "অসম"), আছে("অসমীয়া", "অসম"), আছে("কাম", "ক"), আছে("অক্ষৰ", "ক্ষ"), আছে("ক", ""))',
      ),
    ).toBe('সঁচা মিছা মিছা সঁচা সঁচা\n');
    expect(failCode('বিভাজন(১, ",")')).toBe('R014');
    expect(failCode('যোৰা("অসম", ",")')).toBe('R014');
    expect(failCode('যোৰা(["ক", ১], ",")')).toBe('R014');
    expect(failCode('আছে("ক", ১)')).toBe('R014');
  });

  it('checks built-in arity', () => {
    const d = fail('দৈৰ্ঘ্য()').diagnostic;
    expect(d.code).toBe('R006');
    expect(failCode('সোধা(১, ২)', { readLine: () => '' })).toBe('R006');
  });

  it('সোধা — reads lines from the host and returns খালী at end of input', () => {
    const input = ['দেবাশীষ'];
    let written = '';
    const interpreter = new Interpreter({
      write: (t) => (written += t),
      readLine: () => input.shift() ?? null,
    });
    interpreter.run(parse('ধৰা ক = সোধা("নাম? ")\nধৰা খ = সোধা()\nকোৱা(ক, খ)'));
    expect(written).toBe('নাম? দেবাশীষ খালী\n');
  });

  it('সোধা — fails cleanly when the host provides no input', () => {
    expect(failCode('সোধা()')).toBe('R015');
  });

  it('ভাস্কৰাব্দ and তাৰিখ — Assamese solar calendar and Gregorian date formatting', () => {
    expect(
      lines(
        'কোৱা(ভাস্কৰাব্দ(২০২৬, ৪, ১৫))\nকোৱা(ভাস্কৰাব্দ(২০২৬, ৪, ১৪))\nকোৱা(ভাস্কৰাব্দ(২০২৬, ১, ১৫))',
      ),
    ).toEqual([
      '[১৪৩৩, "ব\'হাগ", ১, "বুধবাৰ", "গ্ৰীষ্ম"]',
      '[১৪৩২, "চ\'ত", ৩১, "মঙলবাৰ", "বসন্ত"]',
      '[১৪৩২, "মাঘ", ১, "বৃহস্পতিবাৰ", "শীত"]',
    ]);
    expect(lines('কোৱা(ভাস্কৰাব্দ(২০২৪, ৩, ১৪))\nকোৱা(ভাস্কৰাব্দ(২০২৬, ১০, ১৮))')).toEqual([
      '[১৪৩০, "ফাগুন", ৩১, "বৃহস্পতিবাৰ", "বসন্ত"]',
      '[১৪৩৩, "কাতি", ১, "দেওবাৰ", "হেমন্ত"]',
    ]);
    expect(lines('কোৱা(তাৰিখ(২০২৬, ৪, ১৫))\nকোৱা(তাৰিখ(২০২৬, ১১, ১৭))')).toEqual([
      'বুধবাৰ, ১৫ এপ্ৰিল ২০২৬',
      'মঙলবাৰ, ১৭ নৱেম্বৰ ২০২৬',
    ]);
    expect(run('dhora t = bhaskarabda(2026, 4, 15)\nkowa(t[0], t[2], tarikh(2026, 4, 15))')).toBe(
      '1433 1 বুধবাৰ, 15 এপ্ৰিল 2026\n',
    );
    expect(
      lines('কোৱা(ভাস্কৰাব্দ(২০২৬, ২, ৩০))\nকোৱা(তাৰিখ(২০২৬, ১৩, ১))\nকোৱা(ভাস্কৰাব্দ(২০২৬, ৪.৫, ১))'),
    ).toEqual(['খালী', 'খালী', 'খালী']);
    expect(lines('কোৱা(দৈৰ্ঘ্য(ভাস্কৰাব্দ()))\nকোৱা(প্ৰকাৰ(তাৰিখ()))')).toEqual(['৫', 'পাঠ']);
    expect(failCode('ভাস্কৰাব্দ(২০২৬)')).toBe('R006');
    expect(failCode('তাৰিখ(২০২৬, ৪)')).toBe('R006');
    expect(failCode('ভাস্কৰাব্দ("২০২৬", ৪, ১৫)')).toBe('R014');
    expect(failCode('তাৰিখ(২০২৬, "৪", ১৫)')).toBe('R014');
  });
});

describe('isolation', () => {
  it('exposes no host objects', () => {
    for (const name of ['process', 'require', 'globalThis', 'eval', 'console', 'Function']) {
      expect(failCode(`কোৱা(${name})`), name).toBe('R001');
    }
  });
});
