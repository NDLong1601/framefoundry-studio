"""Tiếng của phim. Mỗi hành động nhìn thấy được có một tiếng, đúng giây nó chạm: khoảng 8 đến 11 tiếng mỗi giây."""
HERO=None          # giây của cú nhấn lớn: nhạc nín, phòng vang dài. Trùng HIT trong story.js.
# giây, tên tiếng, độ mạnh (3-6 nền và vải, 6-9 thao tác, 9-13 chạm mạnh; riêng cú nhấn ghi dB so với giọng, 3-7), trái -1 .. phải 1, cao độ
C=[
 (.0,'whoosh',10,.2),
]
# Đưa độ mạnh về dB so với giọng. mix báo fxVsVoiceMedian: đích -8 đến -10, chỉnh số 15.4 nếu lệch.
C=sorted((a[0],a[1],a[2]+(-.2 if HERO and abs(a[0]-HERO)<.12 else -15.4),*a[3:]) for a in C)
