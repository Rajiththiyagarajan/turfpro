
from pathlib import Path
path = Path( src/pages/AdminTurfSlots.jsx)
text = path.read_text()
needle =  const displayBookingId\n
idx = text.find(needle)
