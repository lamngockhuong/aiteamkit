# Changelog

## [0.0.14](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.13...atkx-v0.0.14) (2026-12-30)


### Bug Fixes

* let the secret scan write the masked diff an agent reads ([#269](https://github.com/lamngockhuong/aiteamkit/issues/269)) ([8a6c614](https://github.com/lamngockhuong/aiteamkit/commit/8a6c614baed67622ac4d22a5f13955ed77858be1)), closes [#267](https://github.com/lamngockhuong/aiteamkit/issues/267)
* start the read-only reviewer without the CLAUDE.md files ([#271](https://github.com/lamngockhuong/aiteamkit/issues/271)) ([857a8a4](https://github.com/lamngockhuong/aiteamkit/commit/857a8a4c7bf9ead9f488e11734060721cac4add1))

## [0.0.13](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.12...atkx-v0.0.13) (2026-12-26)


### Features

* add atkx:request-audit, measuring what a web app asks its APIs for ([#245](https://github.com/lamngockhuong/aiteamkit/issues/245)) ([12180ff](https://github.com/lamngockhuong/aiteamkit/commit/12180ff0f483862132218ee1485b5fe99af46c39))


### Bug Fixes

* report a socket tool started by an argument list in the network gate ([#251](https://github.com/lamngockhuong/aiteamkit/issues/251)) ([17b4279](https://github.com/lamngockhuong/aiteamkit/commit/17b4279359915b39826732c35e0f39449987f231))
* report ssh, netcat, telnet, ftp and two-word package runners in the network gate ([#254](https://github.com/lamngockhuong/aiteamkit/issues/254)) ([79a82b6](https://github.com/lamngockhuong/aiteamkit/commit/79a82b630565aa082d57e9cdaec03365bb76b1f4))
* write the byte-order mark as \uFEFF so the trigger runner measures atk again ([#246](https://github.com/lamngockhuong/aiteamkit/issues/246)) ([0bbb915](https://github.com/lamngockhuong/aiteamkit/commit/0bbb9151daa91445b4d2983763a27a47ee5c741e))

## [0.0.12](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.11...atkx-v0.0.12) (2026-12-22)


### Bug Fixes

* cite declarations rather than lines in atk:spec reference documents ([#239](https://github.com/lamngockhuong/aiteamkit/issues/239)) ([b1dce3b](https://github.com/lamngockhuong/aiteamkit/commit/b1dce3b81170d03bba27cb3a50481f490f34060b))

## [0.0.11](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.10...atkx-v0.0.11) (2026-11-30)


### Bug Fixes

* raise the SKILL.md ceiling from 300 to 500 lines ([#230](https://github.com/lamngockhuong/aiteamkit/issues/230)) ([62e3ce6](https://github.com/lamngockhuong/aiteamkit/commit/62e3ce67b45444f1883540d8310a63c35aa14f89))

## [0.0.10](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.9...atkx-v0.0.10) (2026-11-29)


### Bug Fixes

* classify a rule the run does not meet in time as a skill gap in atkx:skill-eval --review ([#227](https://github.com/lamngockhuong/aiteamkit/issues/227)) ([b76a0eb](https://github.com/lamngockhuong/aiteamkit/commit/b76a0eb5292aff2c46b4ac5f9e5060b6327fff01))

## [0.0.9](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.8...atkx-v0.0.9) (2026-11-10)


### Features

* let atk:orchestrate --unattended pass a short list of gates provisionally and queue every gate for its person ([#199](https://github.com/lamngockhuong/aiteamkit/issues/199)) ([dd1c1b3](https://github.com/lamngockhuong/aiteamkit/commit/dd1c1b32f75a35bc2b7e4a4b69029c95c965b1fb))

## [0.0.8](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.7...atkx-v0.0.8) (2026-11-06)


### Bug Fixes

* write skill triggers in English and keep the trigger evals in three languages ([#182](https://github.com/lamngockhuong/aiteamkit/issues/182)) ([96eea03](https://github.com/lamngockhuong/aiteamkit/commit/96eea034ca0a39e7acd9d93921dc2a67dfb7accb))

## [0.0.7](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.6...atkx-v0.0.7) (2026-11-04)


### Features

* add atkx:doc-audit, checking each claim of a document against its source ([#162](https://github.com/lamngockhuong/aiteamkit/issues/162)) ([1c592b4](https://github.com/lamngockhuong/aiteamkit/commit/1c592b42d1e692a5ff3a942fba7a30be9edb36aa))

## [0.0.6](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.5...atkx-v0.0.6) (2026-10-10)


### Features

* keep secrets and wide reading out of the session, resume long runs, ship a read-only reviewer agent ([#113](https://github.com/lamngockhuong/aiteamkit/issues/113)) ([48f2f0b](https://github.com/lamngockhuong/aiteamkit/commit/48f2f0b3ae0bd3dfe277ced832601e341380ee66))


### Bug Fixes

* name the credential stores rule 9 keeps unread, report a renamed .env, and mask every diff an agent reads ([#116](https://github.com/lamngockhuong/aiteamkit/issues/116)) ([92e1a54](https://github.com/lamngockhuong/aiteamkit/commit/92e1a543b765207371e8c0f3cb6f7793ecbcdd7f))

## [0.0.5](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.4...atkx-v0.0.5) (2026-10-09)


### Bug Fixes

* **skill-eval:** start no plugin process whose code the person has not read ([#111](https://github.com/lamngockhuong/aiteamkit/issues/111)) ([b181ed7](https://github.com/lamngockhuong/aiteamkit/commit/b181ed7c329a9ef4028943ad556cfe3a3375144d))

## [0.0.4](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.3...atkx-v0.0.4) (2026-10-02)


### Bug Fixes

* **skill-eval:** gate a plugin's hooks before measuring triggers ([#105](https://github.com/lamngockhuong/aiteamkit/issues/105)) ([1e28a61](https://github.com/lamngockhuong/aiteamkit/commit/1e28a61487c5f904e2619a995d36306b80f14015))

## [0.0.3](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.2...atkx-v0.0.3) (2026-10-02)


### Features

* **skill-eval:** rank review deviations and offer to save the report ([#102](https://github.com/lamngockhuong/aiteamkit/issues/102)) ([3f1805f](https://github.com/lamngockhuong/aiteamkit/commit/3f1805f168dea0f61706a041fcd728f55a733611))


### Bug Fixes

* **skill-eval:** ask which skill to evaluate instead of picking one ([#100](https://github.com/lamngockhuong/aiteamkit/issues/100)) ([87997c8](https://github.com/lamngockhuong/aiteamkit/commit/87997c8516aeef2f1985b292b98eccc825adebce))

## [0.0.2](https://github.com/lamngockhuong/aiteamkit/compare/atkx-v0.0.1...atkx-v0.0.2) (2026-10-02)


### Features

* **skill-eval:** add atkx:skill-eval, the first atkx skill ([#96](https://github.com/lamngockhuong/aiteamkit/issues/96)) ([043e024](https://github.com/lamngockhuong/aiteamkit/commit/043e0241f7736024103fe61d877990292702f720))

## 0.0.1 (2026-10-01)


### Bug Fixes

* move atk into plugins/atk/ and add an empty atkx beside it ([#88](https://github.com/lamngockhuong/aiteamkit/issues/88)) ([ed02384](https://github.com/lamngockhuong/aiteamkit/commit/ed02384e061b3a496ca2b220957b132b69608679))
