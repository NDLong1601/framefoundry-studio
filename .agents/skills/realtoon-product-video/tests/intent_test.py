import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from intent import classify,segment,compile_plan
checks=[("không có tác dụng tạo bọt","negative"),("tuyệt đối tránh giày vải","warning"),("da trơn và giày vải","compare"),("không phải 138.999 đồng","review"),("không kịp khô","damp"),("vết bẩn","detail"),("đau nhói","pain"),("không gây ngứa","negative"),("bấm giỏ hàng góc trái","cta")]
for sentence,expected in checks:
 words=[dict(w=w,s=i*.3,e=i*.3+.27) for i,w in enumerate(sentence.split())]
 caps=segment(words)
 p=dict(captions=caps)
 shots=compile_plan(p,words)
 assert shots[0]['kind']==expected,(sentence,caps,shots)
 if expected in ('review','negative','warning'):assert not shots[0].get('texture') and not shots[0].get('value')
 if expected=='cta':assert shots[0]['side']=='left'
 print(expected,shots[0]['effect'])
print('PASS',len(checks))
