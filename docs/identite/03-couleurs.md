# 3. Les couleurs

## L'ancrage
Imposé par le brief : bleu nuit (teinte 218°). Il tombe dans la zone du « bleu d'entreprise » ; c'est accepté car c'est une contrainte du cabinet, et la nuit très sombre (#131F33) l'éloigne du bleu générique #2563EB. L'or est un laiton mat (40°), l'ivoire un papier chaud (42°).

## Les gammes
Voir `tokens.css` : nuit-50 → 950, or-50 → 950, ivoire-50 → 500.

## Les couleurs de sens
| Sens | Valeur | Emploi |
| --- | --- | --- |
| Succès | #2F6B4F | Message envoyé |
| Attention | #8A5A12 | Fermeture, avertissement |
| Erreur | #A23B2C | Champ invalide, échec d'envoi |

## L'affectation
| Rôle | Prend |
| --- | --- |
| Fond / alterné / surface | ivoire-50 / ivoire-100 / #FFFEFB |
| Texte / texte doux | nuit-900 / nuit-500 |
| Action (fond clair) | nuit-900, texte ivoire ; survol nuit-700 |
| Action (fond nuit) | or-400, texte nuit-900 ; survol or-300 |
| Étiquette or sur ivoire | or-700 |
| Filet décoratif | or-500 |
| Bordure / bordure de champ | ivoire-300 / nuit-400 |
| Focus | or-600 (clair), or-300 (nuit) |

## Contrastes vérifiés (scripts/contraste.py)
| Paire | Rapport | Verdict |
| --- | --- | --- |
| nuit-900 sur ivoire-50 | 15,70:1 | AAA |
| nuit-500 sur ivoire-50 | 6,20:1 | AA |
| or-700 sur ivoire-50 | 5,81:1 | AA |
| or-400 sur nuit-900 | 7,15:1 | AAA |
| nuit-900 sur or-400 (bouton) | 7,15:1 | AAA |
| nuit-200 sur nuit-900 | 10,54:1 | AAA |
| nuit-400 sur surface (bordure de champ) | 4,01:1 | ≥ 3:1 |
| or-600 sur ivoire-50 (focus) | 4,09:1 | ≥ 3:1 |
| or-500 sur ivoire-50 | 2,89:1 | décoratif uniquement, jamais de texte |
| succès / attention / erreur sur surface | 6,24 / 5,86 / 6,51:1 | AA |

## Thème sombre
Pas pour cette version. Les sections en bleu nuit (accueil, appel, pied) font partie du thème clair.
