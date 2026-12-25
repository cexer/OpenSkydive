import os,pathlib,sys,tempfile,unittest
from entrypoints import write_entrypoints
class EntrypointBytes(unittest.TestCase):
 def test_shell_lf_and_cmd_crlf(self):
  root=pathlib.Path(os.environ['COMPUTER_USE_TEST_TMP']);root.mkdir(parents=True,exist_ok=True)
  stage=pathlib.Path(tempfile.mkdtemp(prefix='eol-',dir=root));write_entrypoints(stage)
  shell=(stage/'install.sh').read_bytes();cmd=(stage/'install.cmd').read_bytes()
  self.assertTrue(shell.startswith(b'#!/bin/sh\n'));self.assertNotIn(b'\r',shell)
  self.assertEqual(shell.count(b'\n'),4);self.assertNotIn(b'\xef\xbb\xbf',shell)
  self.assertNotIn(b'\r\r\n',cmd);self.assertEqual(cmd.count(b'\r\n'),4)
  self.assertNotIn(b'\n',cmd.replace(b'\r\n',b''))
if __name__=='__main__':unittest.main()
