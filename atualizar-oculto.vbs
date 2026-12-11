' Roda o atualizar.js sem abrir janela preta. Usado pelo Agendador de Tarefas do Windows.
Set shell = CreateObject("WScript.Shell")
pasta = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = pasta
shell.Run """C:\Program Files\nodejs\node.exe"" """ & pasta & "\atualizar.js""", 0, True
