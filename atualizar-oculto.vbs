' Roda o atualizar.js e depois o publicar.js (envio ao GitHub) sem abrir janela preta.
' Usado pelo Agendador de Tarefas do Windows.
Set shell = CreateObject("WScript.Shell")
pasta = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = pasta
shell.Run """C:\Program Files\nodejs\node.exe"" """ & pasta & "\atualizar.js""", 0, True
shell.Run """C:\Program Files\nodejs\node.exe"" """ & pasta & "\publicar.js""", 0, True
