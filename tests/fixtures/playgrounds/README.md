# Python Playground compatibility fixtures

These files freeze the Python Playground formats that already exist in the
repository. They are test inputs, not user data.

- `python-workspace-v1.json` is a representative `localStorage` payload using
  the existing version 1 schema and storage key.
- `python-project-manifest-v1.json` is the expected manifest for the sample
  source files and fixed export timestamp used by the compatibility test.
- `python-project-v1.zip` is a small standards-compliant ZIP using the existing
  version 1 manifest and `files/*.py` paths. It exercises importing a stable
  archive independently of the current exporter implementation.

Keep these fixtures stable during internal refactors. Change them only as part
of an explicit compatibility or format-version decision, and update the tests
to explain how existing user projects remain readable.

The existing read helper leaves unknown or malformed saved values untouched.
The current writer does not yet guard against replacing such a value; Phase C
must add that protection at the repository boundary before the new storage
adapter is connected to the UI.
