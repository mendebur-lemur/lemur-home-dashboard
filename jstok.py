"""Küçük JavaScript ayırıcısı (yalnız build.py kullanır): yorumları ve gereksiz boşlukları atar, üst düzey adları bulur.
Adlar ve kod değişmez; satır sonları kalır (hata kayıtlarında satır bulunabilsin, noktalı virgülsüz satırlar bozulmasın)."""
import re

_WS = re.compile(r"[\s\ufeff]+")
_ID = re.compile(r"[A-Za-z_$\u0080-\uffff][\w$\u0080-\uffff]*")
_NUM = re.compile(r"(?:0[xXbBoO][\da-fA-F_]+|(?:\d[\d_]*)?\.?\d[\d_]*(?:[eE][+-]?\d+)?\.?)n?")
_STR = re.compile(r"'(?:[^'\\\n]|\\[\s\S])*'|\"(?:[^\"\\\n]|\\[\s\S])*\"")
_RE = re.compile(r"/(?![*/])(?:[^\\/\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*")
_TPL = re.compile(r"(?:[^`\\$]|\\[\s\S]|\$(?!\{))*")
_OP = re.compile(r">>>=|\.\.\.|===|!==|\*\*=|<<=|>>=|>>>|=>|==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|/=|%=|&=|\|=|\^=|<<|>>|\*\*|\?\?|\?\.|[{}()\[\];,<>+\-*/%&|^!~?:=.@#]")
_BEFORE_RE = {"return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "instanceof", "yield", "await"}


def tokens(s):
    """(tür, metin): ws | com | id | num | str | re | tpl | op. Şablonlar tek tek parçalar hâlinde, içindeki kod ayrı gelir."""
    i, n, out, prev, stack = 0, len(s), [], None, []
    while i < n:
        c = s[i]
        kind, m = None, None
        if c in " \t\r\n\ufeff":
            kind, m = "ws", _WS.match(s, i)
        elif s.startswith("//", i):
            j = s.find("\n", i)
            j = n if j < 0 else j
            out.append(("com", s[i:j])); i = j
            continue
        elif s.startswith("/*", i):
            j = s.index("*/", i) + 2
            out.append(("com", s[i:j])); i = j
            continue
        elif c == "`" or (c == "}" and stack and stack[-1] == 0):
            if c == "}":
                stack.pop()
            m = _TPL.match(s, i + 1)
            j = m.end()
            if s.startswith("${", j):
                j += 2; stack.append(0); prev = ("op", "{")
            elif s[j:j + 1] == "`":
                j += 1; prev = ("str", "`")
            else:
                raise SystemExit("jstok: kapanmayan şablon: " + s[i:i + 60])
            out.append(("tpl", s[i:j])); i = j
            continue
        elif c in "'\"":
            kind, m = "str", _STR.match(s, i)
        elif c.isdigit() or (c == "." and s[i + 1:i + 2].isdigit()):
            kind, m = "num", _NUM.match(s, i)
        elif c == "/" and (prev is None or (prev[0] == "op" and prev[1] not in (")", "]", "}")) or (prev[0] == "id" and prev[1] in _BEFORE_RE)):
            kind, m = "re", _RE.match(s, i)
        else:
            m = _ID.match(s, i)
            if m:
                kind = "id"
            else:
                kind, m = "op", _OP.match(s, i)
        if not m or m.end() == i:
            raise SystemExit("jstok: okunamayan kod: " + repr(s[i:i + 60]))
        tx = m.group(0)
        out.append((kind, tx)); i = m.end()
        if kind != "ws":
            prev = (kind, tx)
            if stack and kind == "op":
                stack[-1] += (tx == "{") - (tx == "}")
    return out


def strip(toks):
    """Yorumsuz, girintisiz metin. /*! ile başlayan lisans satırı kalır."""
    out, prev, gap = [], None, ""
    word = ("id", "num", "re")
    for k, x in toks:
        if k == "com" and x.startswith("/*!"):
            out.append(x + "\n"); prev, gap = None, ""
            continue
        if k in ("ws", "com"):
            gap = "\n" if "\n" in x or gap == "\n" else " "
            continue
        if gap and prev:
            if gap == "\n":
                if not (prev[0] == "op" and prev[1] in ("{", "(", "[", ",", ";") or (k == "op" and x in ("}", ")", "]"))):
                    out.append("\n")
            elif (prev[0] in word and k in word) or (prev[0] == "op" and k == "op" and prev[1][-1] in "+-" and x[0] in "+-") or (prev[0] == "op" and prev[1][-1] == "/" and k == "re") or (prev[0] == "num" and x[0] == "."):
                out.append(" ")
        out.append(x); prev, gap = (k, x), ""
    return "".join(out) + "\n"


def top_names(toks):
    """Üst düzeyde (hiçbir ayracın içinde olmadan) tanımlanan adlar: {ad: const | let | var | function | class}."""
    T = [t for t in toks if t[0] not in ("ws", "com")]
    names, depth, tpl, decl, want = {}, 0, 0, None, None
    for i, (k, x) in enumerate(T):
        if k == "tpl":
            depth += x.endswith("${") - x.startswith("}")
            continue
        if k == "op" and x in "{([":
            if decl and want == "name" and depth == 0:
                raise SystemExit("jstok: üst düzeyde parçalayarak tanım (const {a} = ...) desteklenmiyor")
            depth += 1
            continue
        if k == "op" and x in "})]":
            depth -= 1
            if depth == 0 and x == "}" and decl in ("function", "class"):
                decl = None
            continue
        if depth:
            continue
        if want == "name" and k == "id":
            names[x] = decl; want = None
        elif k == "id" and x in ("const", "let", "var", "function", "class") and not (T[i - 1][1] in ("=", "(", ",", "=>") if i else False):
            decl, want = x, "name"
        elif k == "op" and x == "," and decl in ("const", "let", "var"):
            want = "name"
        elif k == "op" and x == ";":
            decl, want = None, None
    return names


def used(toks):
    """Kodda bağımsız ad olarak geçenler (nokta ardındakiler ve nesne anahtarları dışında; fazlası olabilir, eksiği olmaz)."""
    T = [t for t in toks if t[0] not in ("ws", "com")]
    U = set()
    for i, (k, x) in enumerate(T):
        if k == "id" and not (i and T[i - 1][1] in (".", "?.")):
            nx = T[i + 1][1] if i + 1 < len(T) else ""
            if nx == ":" and i and T[i - 1][1] in ("{", ","):
                continue
            U.add(x)
    return U
