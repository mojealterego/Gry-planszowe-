# BoardVerse MAX 1.2 — lokalny import źródeł

Importer przenosi zweryfikowany pakiet źródłowy do czystego klonu tego repozytorium.

## Wymagania
- Node.js 22+, npm, Git i `unzip`.
- Czysty klon repozytorium na gałęzi `main`.
- Plik `BoardVerse-MAX-1.2-Source.zip` o SHA-256:
  `8fefe4d1424ac0afcd136e8aaf29cd07301f2e5d92321aa472cc5a65ad779668`.

## Uruchomienie

Z katalogu głównego repozytorium:

```bash
node scripts/import-source-package.mjs /pełna/ścieżka/BoardVerse-MAX-1.2-Source.zip
```

Skrypt sprawdza gałąź, czystość drzewa Git, checksumę, 75 wpisów archiwum, ścieżki ZIP i konflikty plików. Najpierw wykonuje testy, build, symulację i benchmark w stagingu; dopiero po ich sukcesie kopiuje pliki. Zachowuje README i bieżące docs, nie usuwa plików, a różną treść może zastąpić wyłącznie w `package.json`. Tworzy `docs/SOURCE_PACKAGE_IMPORT.json` z SHA-256 importowanych plików. Nie wykonuje commita ani pushowania.

## Weryfikacja i zapis

```bash
git status --short
git diff --check
git diff --stat
```

Po przejrzeniu zmian:

```bash
git add .gitignore capacitor.config.json index.html package.json assets public scripts src tests docs/SOURCE_PACKAGE_IMPORT.json
git commit -m "feat: import BoardVerse MAX 1.2 app source"
git push origin main
```

Nie używaj `git reset`, `git clean` ani force-push. Przy konflikcie skrypt zatrzymuje import przed zmianą istniejących plików. Testy i benchmark wykonane lokalnie nie potwierdzają działania na Androidzie; APK i urządzenia należą do końcowej fazy roadmapy.
