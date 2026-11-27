# Viola

Mini app web in stile TikTok con tema viola. È un prototipo **solo frontend**: nessun account, nessun backend, nessun dato inviato online.

## Avvio

Apri `index.html` direttamente nel browser oppure avvia un server locale:

```bash
cd viola-app
python -m http.server 8765
```

e vai su `http://localhost:8765`.

## Funzionalità

- Feed verticale a scorrimento con snap e autoplay dei video caricati
- Tab «Seguiti» / «Per te» con filtro degli autori
- Mi piace (anche con doppio tap), salvataggio, commenti, condivisione
- Ricerca utenti e video
- Caricamento locale di un video/immagine con anteprima e pubblicazione nel feed
- Menu laterale, tastiera (↑/↓ per cambiare video, `M` per il muto)
- Interfaccia responsive: a schermo intero su mobile, incorniciata su desktop

## File

- `index.html` — struttura dell'interfaccia
- `styles.css` — tema viola e layout
- `app.js` — dati demo e logica delle interazioni

I video sono dimostrativi (sfondi animati con emoji); i file caricati restano nella memoria del browser e scompaiono al refresh.
