# LEGISLANDIA-WEB

Versiunea digitală a jocului de masă LEGISLAND. HTML5, CSS3 și JavaScript simplu, fără server și fără biblioteci externe.

## Pornire

- **Pe calculator:** deschide `index.html`.
- **GitHub Pages:** urcă tot conținutul folderului în repository, apoi Settings → Pages → Deploy from a branch → `main` / root.

## Structura

| Folder | Conținut |
|---|---|
| `js/data/` | Conținutul: 35 de cazuri, 35 de planuri, roluri, cartele, tabla de punctaj |
| `js/core/` | Logica: reguli, punctaj, întrebări, jucători digitali, salvare |
| `js/ui/` | Interfața: ecrane, plan interactiv, tablă, sunet, tutorial |
| `css/` | Stilurile, pe secțiuni |
| `assets/` | Grafica originală, optimizată pentru web |
| `tests/` | `node tests/simulare.js` joacă automat 1.200 de partide și verifică regulile |

## Unde modifici

- Textul unui caz sau răspunsurile: `js/data/cases.js`
- Textul sau poziția unei acțiuni pe plan: `js/data/plans.js` (`x`, `y` în procente)
- Culorile de bază: primele rânduri din `css/base.css`
- Ritmul jucătorilor digitali: `js/core/ai.js`, `A.LEVELS`

## Interpretări ale regulamentului

- Setul are 130 de cartele de acțiune (pag. 7). Pagina 10 menționează 147; s-a folosit 130, suma categoriilor.
- Bonusul cartelei de pedeapsă se acordă o dată pe tură (pag. 13), doar dacă pedeapsa nu a fost anulată.
- O cartelă Antilex anulată eliberează acțiunea de sub ea, inclusiv după Corupție sau Furt.
- Codul și tipul cazurilor 007 și 017 sunt cele de pe cartele (penal); planșele lor sunt marcate contravențional.
- La întrebarea despre drepturi este suficient unul dintre drepturile de pe cartelă.
