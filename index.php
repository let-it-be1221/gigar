<?php
// Redirect root Apache requests (e.g. http://localhost/gigar/ or http://localhost:8090/gigar/)
// directly to the active frontend application.
header('Location: http://localhost:5173/');
exit;
