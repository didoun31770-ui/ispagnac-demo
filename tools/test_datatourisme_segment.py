import json,tempfile,unittest
from pathlib import Path
from datatourisme_segment import segment,LIMITS
class Segmentation(unittest.TestCase):
    def test_real_indexes(self):
        for zone in ("ispagnac","jalberterie","savignac"):
            source=Path("data/tourisme-index-extended")/zone
            with tempfile.TemporaryDirectory() as tmp:
                root=Path(tmp)
                (root/"index.json").write_bytes((source/"index.json").read_bytes())
                (root/"details").symlink_to((source/"details").resolve(),target_is_directory=True)
                m=segment(root)
                rows=json.loads((root/"index.json").read_text())["records"]
                result=[]
                lower=-1
                for b in m["bands"]:
                    part=json.loads((root/b["file"]).read_text())
                    self.assertEqual(len(part),b["count"])
                    self.assertTrue(all(lower<r["location"]["distanceKm"] and (b["maxKm"]==60 or r["location"]["distanceKm"]<=b["maxKm"]) for r in part))
                    result.extend(part)
                    lower=b["maxKm"]
                self.assertEqual(sorted(r["id"] for r in rows),sorted(r["id"] for r in result))
    def test_boundaries(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            (root/"detail.json").write_text("{}")
            rows=[dict(id=str(i),location=dict(distanceKm=d),detail="detail.json") for i,d in enumerate((0,5,5.01,10,20,30,40,50,60,61.2))]
            (root/"index.json").write_text(json.dumps(dict(generated="test",records=rows)))
            m=segment(root)
            self.assertEqual([b["count"] for b in m["bands"]],[2,2,1,1,1,1,2])
            rows.append(rows[0])
            (root/"index.json").write_text(json.dumps(dict(generated="test",records=rows)))
            with self.assertRaises(ValueError): segment(root)
if __name__=="__main__": unittest.main()
