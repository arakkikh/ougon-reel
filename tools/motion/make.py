# 攻撃の動きの絵を全部作り直す: python3 tools/motion/make.py
import sys; sys.dont_write_bytecode=True
import parts,trial,senshi,yumi,yari,mahou,kihei,kettou,jester,zako,kyouteki,boss,aruki
for m in (trial,senshi,yumi,yari,mahou,kihei,kettou,jester,zako,kyouteki,boss,aruki): m.make()
parts.write()
print(len(parts.TABLE),'体')
