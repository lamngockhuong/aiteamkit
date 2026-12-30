# Changelog

## [0.1.33](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.32...atk-v0.1.33) (2026-12-30)


### Features

* install a worktree's dependencies and let heavy commands take turns in atk:orchestrate ([#282](https://github.com/lamngockhuong/aiteamkit/issues/282)) ([282bba2](https://github.com/lamngockhuong/aiteamkit/commit/282bba2cd924c55d55b3e6a7eea53f6c714505b2))
* keep talking while jobs run, with atk:orchestrate waiting on panes in the background ([#281](https://github.com/lamngockhuong/aiteamkit/issues/281)) ([fd145ec](https://github.com/lamngockhuong/aiteamkit/commit/fd145ec4830a0c74e7c0480da8856d81dde9069f))
* read screenshots, videos and manuals of an existing app in atk:intake ([#275](https://github.com/lamngockhuong/aiteamkit/issues/275)) ([6df6a2d](https://github.com/lamngockhuong/aiteamkit/commit/6df6a2d286ac3b7bde8480464f90051a9c4d4c67))
* relay a pane job's plain-text question and never type over a person in atk:orchestrate ([#280](https://github.com/lamngockhuong/aiteamkit/issues/280)) ([39a6ad5](https://github.com/lamngockhuong/aiteamkit/commit/39a6ad5efd83dd33310d136b0e934a8e77bbc6de))
* review a written requirement against the client's request in atk:intake ([#283](https://github.com/lamngockhuong/aiteamkit/issues/283)) ([94a64e4](https://github.com/lamngockhuong/aiteamkit/commit/94a64e46942653df7ec5950f8fef0fc90800e86e))
* tell the approver if a revert is enough and who sees a failure ([#272](https://github.com/lamngockhuong/aiteamkit/issues/272)) ([af33ca1](https://github.com/lamngockhuong/aiteamkit/commit/af33ca1ffd8f73d94bfbb5f152515775b9185455))


### Bug Fixes

* keep a deleted or renamed key, and a dump with a quoted path, out of the masked diff ([#286](https://github.com/lamngockhuong/aiteamkit/issues/286)) ([04a436c](https://github.com/lamngockhuong/aiteamkit/commit/04a436c5f29e5eeb5b11c613a1cda24ba5cbc8f5))
* keep an atk:fix job's carried-forward findings in its fix report ([#264](https://github.com/lamngockhuong/aiteamkit/issues/264)) ([ae680bd](https://github.com/lamngockhuong/aiteamkit/commit/ae680bd15a3f5ab8481522d020c22823d292a1c1)), closes [#151](https://github.com/lamngockhuong/aiteamkit/issues/151)
* let the secret scan write the masked diff an agent reads ([#269](https://github.com/lamngockhuong/aiteamkit/issues/269)) ([8a6c614](https://github.com/lamngockhuong/aiteamkit/commit/8a6c614baed67622ac4d22a5f13955ed77858be1)), closes [#267](https://github.com/lamngockhuong/aiteamkit/issues/267)
* read a pull request headless without leaking a key, and send a retest to atk:qa ([#284](https://github.com/lamngockhuong/aiteamkit/issues/284)) ([a18dc44](https://github.com/lamngockhuong/aiteamkit/commit/a18dc4442a95caf081a078f121a252267db7e3d4)), closes [#285](https://github.com/lamngockhuong/aiteamkit/issues/285)
* start the read-only reviewer without the CLAUDE.md files ([#271](https://github.com/lamngockhuong/aiteamkit/issues/271)) ([857a8a4](https://github.com/lamngockhuong/aiteamkit/commit/857a8a4c7bf9ead9f488e11734060721cac4add1))

## [0.1.32](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.31...atk-v0.1.32) (2026-12-26)


### Features

* add atkx:request-audit, measuring what a web app asks its APIs for ([#245](https://github.com/lamngockhuong/aiteamkit/issues/245)) ([12180ff](https://github.com/lamngockhuong/aiteamkit/commit/12180ff0f483862132218ee1485b5fe99af46c39))
* ask when the sources of one request disagree in atk:intake ([#250](https://github.com/lamngockhuong/aiteamkit/issues/250)) ([a2cf0e3](https://github.com/lamngockhuong/aiteamkit/commit/a2cf0e3205c54e543f6b4315bb0520448ed4640c))
* measure before and after when atk:fix takes a slow symptom ([#249](https://github.com/lamngockhuong/aiteamkit/issues/249)) ([6eb4caf](https://github.com/lamngockhuong/aiteamkit/commit/6eb4cafaf0f405b82a9540e1a875b0fd4cc71716))


### Bug Fixes

* re-run only what a review fix touched in atk:implement ([#243](https://github.com/lamngockhuong/aiteamkit/issues/243)) ([452aa34](https://github.com/lamngockhuong/aiteamkit/commit/452aa344a96038823ee184a6c4c821fab13be06f))
* scan every commit a skill leaves, and name its reports by the date form ([#261](https://github.com/lamngockhuong/aiteamkit/issues/261)) ([60877a2](https://github.com/lamngockhuong/aiteamkit/commit/60877a2b550dd4936dbce21543c2a4e3d540d79e))
* word atk:security so the trigger runner measures it, and check every skill passes its gate ([#248](https://github.com/lamngockhuong/aiteamkit/issues/248)) ([92ccbe7](https://github.com/lamngockhuong/aiteamkit/commit/92ccbe7c4b161b99db7ba66e3be7c70a81301cab))
* write the byte-order mark as \uFEFF so the trigger runner measures atk again ([#246](https://github.com/lamngockhuong/aiteamkit/issues/246)) ([0bbb915](https://github.com/lamngockhuong/aiteamkit/commit/0bbb9151daa91445b4d2983763a27a47ee5c741e))

## [0.1.31](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.30...atk-v0.1.31) (2026-12-22)


### Bug Fixes

* cite declarations rather than lines in atk:spec reference documents ([#239](https://github.com/lamngockhuong/aiteamkit/issues/239)) ([b1dce3b](https://github.com/lamngockhuong/aiteamkit/commit/b1dce3b81170d03bba27cb3a50481f490f34060b))

## [0.1.30](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.29...atk-v0.1.30) (2026-12-18)


### Features

* check or reproduce one ticket on a deployed environment with atk:verify --env ([#236](https://github.com/lamngockhuong/aiteamkit/issues/236)) ([0dc6210](https://github.com/lamngockhuong/aiteamkit/commit/0dc6210e3435daea7f86b952f7710c04d9e36fea))


### Bug Fixes

* show the review before the post question, check the head, approve only on request ([#238](https://github.com/lamngockhuong/aiteamkit/issues/238)) ([36a56a6](https://github.com/lamngockhuong/aiteamkit/commit/36a56a65ebe8f61d7bbea38a85cf2d022a6c5129))

## [0.1.29](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.28...atk-v0.1.29) (2026-12-01)


### Features

* before-and-after runtime evidence for fix, verify and run-cases ([#233](https://github.com/lamngockhuong/aiteamkit/issues/233)) ([fb42873](https://github.com/lamngockhuong/aiteamkit/commit/fb4287390b6c0bd5cf26ab9b816a0d05c2949e2e))


### Bug Fixes

* decide whether a path is ignored with git check-ignore -q ([#235](https://github.com/lamngockhuong/aiteamkit/issues/235)) ([45bb54d](https://github.com/lamngockhuong/aiteamkit/commit/45bb54ddc0f3d66cbccec5c40537a1768b320df1))

## [0.1.28](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.27...atk-v0.1.28) (2026-11-29)


### Bug Fixes

* narrow what atk:tailor --feedback counts as a plainly stated rule ([#225](https://github.com/lamngockhuong/aiteamkit/issues/225)) ([a7764b1](https://github.com/lamngockhuong/aiteamkit/commit/a7764b15586db6daba465d32817ee7a1103c5e36))
* say which file references atk:tailor --feedback counts as read at a step ([#228](https://github.com/lamngockhuong/aiteamkit/issues/228)) ([41e6904](https://github.com/lamngockhuong/aiteamkit/commit/41e69040237283d883ccf03bcb77f910ea1b2128))

## [0.1.27](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.26...atk-v0.1.27) (2026-11-25)


### Bug Fixes

* accept a bold id in atk:review inline comments and read posted comments back from the pull request ([#223](https://github.com/lamngockhuong/aiteamkit/issues/223)) ([484d7b6](https://github.com/lamngockhuong/aiteamkit/commit/484d7b614520ba7de1aee694c3f9ffca22203435))

## [0.1.26](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.25...atk-v0.1.26) (2026-11-19)


### Bug Fixes

* post an atk:review review through a script, record the posting gate, and read a pull request from its own worktree ([#219](https://github.com/lamngockhuong/aiteamkit/issues/219)) ([e16d60b](https://github.com/lamngockhuong/aiteamkit/commit/e16d60b4056a7ead85731f25d26637cbfd9ccdc1))

## [0.1.25](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.24...atk-v0.1.25) (2026-11-16)


### Bug Fixes

* ask a person which scope a re-review reads, and take criteria from the ticket's decisions ([#217](https://github.com/lamngockhuong/aiteamkit/issues/217)) ([8b01a52](https://github.com/lamngockhuong/aiteamkit/commit/8b01a528d6e7e90fb269d074a19c4f5b0677f592))

## [0.1.24](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.23...atk-v0.1.24) (2026-11-14)


### Bug Fixes

* ask before atk:security narrows a whole-repository scope, carry placeholder answers by hit, and keep a trace's end last after a late gate ([#214](https://github.com/lamngockhuong/aiteamkit/issues/214)) ([2e8a424](https://github.com/lamngockhuong/aiteamkit/commit/2e8a424d9182cb5474e41a5f28a1b8dd77590675))

## [0.1.23](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.22...atk-v0.1.23) (2026-11-10)


### Features

* give atk:security a --delivery mode that checks a repository before its history goes to a client ([#210](https://github.com/lamngockhuong/aiteamkit/issues/210)) ([96e3eca](https://github.com/lamngockhuong/aiteamkit/commit/96e3eca90033d009994f8643f1c5481ec1c1ab80))
* give atk:security a git history scan that reports commit, path, line and shape, never the value ([#204](https://github.com/lamngockhuong/aiteamkit/issues/204)) ([a765694](https://github.com/lamngockhuong/aiteamkit/commit/a7656947c9454854776ad8c362318a0be9c6f178))
* give atk:security a supply-chain scan that reports candidates by rule, path and line, never a manifest line ([#208](https://github.com/lamngockhuong/aiteamkit/issues/208)) ([cfc9dba](https://github.com/lamngockhuong/aiteamkit/commit/cfc9dba31ccaf224660974d66136eedccc60d523))
* give atk:security findings a reach, a ticket-safe title and chains, and rank malicious packages Critical ([#202](https://github.com/lamngockhuong/aiteamkit/issues/202)) ([1e26ffc](https://github.com/lamngockhuong/aiteamkit/commit/1e26ffced88041c244dc3cf6c1a45f7f2cf5697f))
* let atk:orchestrate --unattended pass a short list of gates provisionally and queue every gate for its person ([#199](https://github.com/lamngockhuong/aiteamkit/issues/199)) ([dd1c1b3](https://github.com/lamngockhuong/aiteamkit/commit/dd1c1b32f75a35bc2b7e4a4b69029c95c965b1fb))


### Bug Fixes

* close what the closing read of atk:security --delivery left, and pyName's - beside . or _ ([#212](https://github.com/lamngockhuong/aiteamkit/issues/212)) ([bb7a8d7](https://github.com/lamngockhuong/aiteamkit/commit/bb7a8d7374d82c4f311b22c34df663d171bcbac4)), closes [#209](https://github.com/lamngockhuong/aiteamkit/issues/209)
* read atk:security history-scan key versions one at a time and stop at --max-seconds ([#205](https://github.com/lamngockhuong/aiteamkit/issues/205)) ([d603574](https://github.com/lamngockhuong/aiteamkit/commit/d603574db9d1521a89e3f794f275fe3617572821))

## [0.1.22](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.21...atk-v0.1.22) (2026-11-08)


### Bug Fixes

* let only a refused trace command show that a run lacks git for its trace ([#194](https://github.com/lamngockhuong/aiteamkit/issues/194)) ([2a82fa6](https://github.com/lamngockhuong/aiteamkit/commit/2a82fa6f6933b9ba3b590ba5447f0b0575582912)), closes [#186](https://github.com/lamngockhuong/aiteamkit/issues/186)
* make atk:fix and atk:implement call the review after stating its cost, without waiting for a yes ([#191](https://github.com/lamngockhuong/aiteamkit/issues/191)) ([c1042f7](https://github.com/lamngockhuong/aiteamkit/commit/c1042f775745c99c6bd193f6eb2074fd9497e63f))
* make atk:review spawn a general agent for band 1 with no diff, and count every refusal a bench turn reports ([#198](https://github.com/lamngockhuong/aiteamkit/issues/198)) ([a7f9b61](https://github.com/lamngockhuong/aiteamkit/commit/a7f9b61d2ebd3a5b5d9c3f4ae9766ad16467e697))

## [0.1.21](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.20...atk-v0.1.21) (2026-11-06)


### Bug Fixes

* make atk:fix reach a test that suddenly started failing ([#183](https://github.com/lamngockhuong/aiteamkit/issues/183)) ([cdeab5e](https://github.com/lamngockhuong/aiteamkit/commit/cdeab5e12d5aa912333dd4203ab819d0ab48ab85))
* write skill triggers in English and keep the trigger evals in three languages ([#182](https://github.com/lamngockhuong/aiteamkit/issues/182)) ([96eea03](https://github.com/lamngockhuong/aiteamkit/commit/96eea034ca0a39e7acd9d93921dc2a67dfb7accb))

## [0.1.20](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.19...atk-v0.1.20) (2026-11-05)


### Features

* let atk:run-cases and atk:verify drive an app on an Android device ([#168](https://github.com/lamngockhuong/aiteamkit/issues/168)) ([568f91a](https://github.com/lamngockhuong/aiteamkit/commit/568f91a795732a14a0284f8da60d6f7c4ebe16cd))


### Bug Fixes

* list a challenge's objections at its close, and give a trace a place for a late correction ([#165](https://github.com/lamngockhuong/aiteamkit/issues/165)) ([e334fc7](https://github.com/lamngockhuong/aiteamkit/commit/e334fc77ca62dab1c68bb34ae333c55e94a962ca))
* make atk:fix quote the spec a bug was logged against, and stop on two records that disagree ([#170](https://github.com/lamngockhuong/aiteamkit/issues/170)) ([7296f62](https://github.com/lamngockhuong/aiteamkit/commit/7296f62f4f39c92c7e66986958b92209b398a825))

## [0.1.19](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.18...atk-v0.1.19) (2026-11-04)


### Features

* add atkx:doc-audit, checking each claim of a document against its source ([#162](https://github.com/lamngockhuong/aiteamkit/issues/162)) ([1c592b4](https://github.com/lamngockhuong/aiteamkit/commit/1c592b42d1e692a5ff3a942fba7a30be9edb36aa))
* estimate points and hours per task, by discipline, without sprint fit ([#158](https://github.com/lamngockhuong/aiteamkit/issues/158)) ([cb16052](https://github.com/lamngockhuong/aiteamkit/commit/cb160524dbcb10bae2e4537d8d19b4eadecc4dd8))
* read atk:estimate comparables once per run, with a dated snapshot ([#161](https://github.com/lamngockhuong/aiteamkit/issues/161)) ([55481d2](https://github.com/lamngockhuong/aiteamkit/commit/55481d2e4ae3cec8e2050c160303c751bbf20173))


### Bug Fixes

* give atk:estimate points per discipline, list --lang, look for the design first ([#164](https://github.com/lamngockhuong/aiteamkit/issues/164)) ([adb3608](https://github.com/lamngockhuong/aiteamkit/commit/adb36086f4c0850295434bf594144bcd2f3bbdad))

## [0.1.18](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.17...atk-v0.1.18) (2026-10-24)


### Features

* explain a review's findings from the repository and answer them in atk:fix ([#153](https://github.com/lamngockhuong/aiteamkit/issues/153)) ([1698f34](https://github.com/lamngockhuong/aiteamkit/commit/1698f3412f1643abed3a77bcd2248e95bcc86ac2))

## [0.1.17](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.16...atk-v0.1.17) (2026-10-23)


### Features

* let the team choose the model of the read-only agents atk spawns ([#148](https://github.com/lamngockhuong/aiteamkit/issues/148)) ([52b0260](https://github.com/lamngockhuong/aiteamkit/commit/52b02601384cd365d49c7201f51402161d664dbf))
* read the review loop's last fixes once more and offer its leftovers as issues ([#150](https://github.com/lamngockhuong/aiteamkit/issues/150)) ([77f9536](https://github.com/lamngockhuong/aiteamkit/commit/77f9536843dd6c41e82e39e80e9b1a2629cc48a6))

## [0.1.16](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.15...atk-v0.1.16) (2026-10-22)


### Features

* split the atk:qa test plan into a master test plan and per-feature plans ([#144](https://github.com/lamngockhuong/aiteamkit/issues/144)) ([a5e6ec1](https://github.com/lamngockhuong/aiteamkit/commit/a5e6ec1aaa65b963ae76098fafdb941b1deac00d))

## [0.1.15](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.14...atk-v0.1.15) (2026-10-21)


### Features

* have atk:review weigh how often an agent rule's gap is met, and give an uncovered state one default ([#141](https://github.com/lamngockhuong/aiteamkit/issues/141)) ([ae7ef05](https://github.com/lamngockhuong/aiteamkit/commit/ae7ef05cbf56af5aaf6f6e56ce7a505a88370578))


### Bug Fixes

* give rule 5's default a route for an absent owner, and carry reach to every review round ([#143](https://github.com/lamngockhuong/aiteamkit/issues/143)) ([3a0c95b](https://github.com/lamngockhuong/aiteamkit/commit/3a0c95b6f7012684dbd89dd68af7f11d966d5160))

## [0.1.14](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.13...atk-v0.1.14) (2026-10-21)


### Features

* close eight definition gaps found by the 2026-10-20 run feedback ([#139](https://github.com/lamngockhuong/aiteamkit/issues/139)) ([ae774f4](https://github.com/lamngockhuong/aiteamkit/commit/ae774f4cc694d573065ff5b674826dd7f06c68d8))

## [0.1.13](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.12...atk-v0.1.13) (2026-10-19)


### Features

* give atk:spec one answer for four project-shape questions, and have atk:init audit an untracked template ([#137](https://github.com/lamngockhuong/aiteamkit/issues/137)) ([7d1071a](https://github.com/lamngockhuong/aiteamkit/commit/7d1071aa9455d3f8c4097c8f0e3b29d745555870)), closes [#135](https://github.com/lamngockhuong/aiteamkit/issues/135)
* keep real values out of every cell of an atk:spec reference document ([#136](https://github.com/lamngockhuong/aiteamkit/issues/136)) ([f066427](https://github.com/lamngockhuong/aiteamkit/commit/f06642774a6938fa4a639c0a171bcbe8dae1e411))

## [0.1.12](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.11...atk-v0.1.12) (2026-10-16)


### Features

* give atk:catchup a document mode that explains a kit record or any other document in plain words ([#131](https://github.com/lamngockhuong/aiteamkit/issues/131)) ([208c1c4](https://github.com/lamngockhuong/aiteamkit/commit/208c1c40dbd413355da699d9874e69fa5bd971a0))
* give atk:spec content rules that hold under any shape and let it write from a project's own spec templates ([#133](https://github.com/lamngockhuong/aiteamkit/issues/133)) ([1a28b84](https://github.com/lamngockhuong/aiteamkit/commit/1a28b84e70e1c5bbbde96d0fc7215713a94e1c03))

## [0.1.11](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.10...atk-v0.1.11) (2026-10-16)


### Features

* make atk:security read the project's own controls and the 2025 OWASP edition, and give atk:release a dependency license audit ([#130](https://github.com/lamngockhuong/aiteamkit/issues/130)) ([18521b0](https://github.com/lamngockhuong/aiteamkit/commit/18521b0cdde3f330e2b03a281b954eff1a94104b))


### Bug Fixes

* answer the author's replies on a later atk:review pass instead of re-posting answered findings ([#128](https://github.com/lamngockhuong/aiteamkit/issues/128)) ([b82b5e3](https://github.com/lamngockhuong/aiteamkit/commit/b82b5e32b1d4e964a01e72dd1785099949816a9d))

## [0.1.10](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.9...atk-v0.1.10) (2026-10-16)


### Bug Fixes

* close the four gaps the first full trial of atk:orchestrate found ([#127](https://github.com/lamngockhuong/aiteamkit/issues/127)) ([777cfa8](https://github.com/lamngockhuong/aiteamkit/commit/777cfa893b00055650ae06109a1d716170e32846))
* cover the atk:orchestrate edge cases left open by the review of [#122](https://github.com/lamngockhuong/aiteamkit/issues/122), and let atk:review take a base ([#124](https://github.com/lamngockhuong/aiteamkit/issues/124)) ([3370eb5](https://github.com/lamngockhuong/aiteamkit/commit/3370eb5ffa5760e6684d829fe76467a3ccb83a39))

## [0.1.9](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.8...atk-v0.1.9) (2026-10-15)


### Features

* add atk:orchestrate, which proposes and runs the atk jobs each piece of work still needs ([#122](https://github.com/lamngockhuong/aiteamkit/issues/122)) ([10f30b1](https://github.com/lamngockhuong/aiteamkit/commit/10f30b12fe6016a29bc9780994823864fe41f3d9))
* every atk skill leaves a run trace, and atk:tailor --feedback --runs reads them ([#119](https://github.com/lamngockhuong/aiteamkit/issues/119)) ([03c655e](https://github.com/lamngockhuong/aiteamkit/commit/03c655e779205d292ad71c82e78436fb39e7eecd))

## [0.1.8](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.7...atk-v0.1.8) (2026-10-13)


### Bug Fixes

* make atk:fix review its own change, and require a moved reference document to be true ([#117](https://github.com/lamngockhuong/aiteamkit/issues/117)) ([b108d9f](https://github.com/lamngockhuong/aiteamkit/commit/b108d9f8173e4b7bfd1810e30dcfb01809a82d1f))

## [0.1.7](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.6...atk-v0.1.7) (2026-10-10)


### Features

* keep secrets and wide reading out of the session, resume long runs, ship a read-only reviewer agent ([#113](https://github.com/lamngockhuong/aiteamkit/issues/113)) ([48f2f0b](https://github.com/lamngockhuong/aiteamkit/commit/48f2f0b3ae0bd3dfe277ced832601e341380ee66))


### Bug Fixes

* name the credential stores rule 9 keeps unread, report a renamed .env, and mask every diff an agent reads ([#116](https://github.com/lamngockhuong/aiteamkit/issues/116)) ([92e1a54](https://github.com/lamngockhuong/aiteamkit/commit/92e1a543b765207371e8c0f3cb6f7793ecbcdd7f))

## [0.1.6](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.5...atk-v0.1.6) (2026-10-08)


### Bug Fixes

* **review:** list every finding in the --comment summary, carry identifiers from the thread, and keep reviewer agents from starting services ([#109](https://github.com/lamngockhuong/aiteamkit/issues/109)) ([6346212](https://github.com/lamngockhuong/aiteamkit/commit/6346212276cef6d365d29cf5daf52dc175ff2f1f))

## [0.1.5](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.4...atk-v0.1.5) (2026-10-02)


### Bug Fixes

* **spec,git:** close gaps found in spec and git runs ([#107](https://github.com/lamngockhuong/aiteamkit/issues/107)) ([a33ede6](https://github.com/lamngockhuong/aiteamkit/commit/a33ede68d91848cb2a053c86d225c7d1fa4fcb72))

## [0.1.4](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.3...atk-v0.1.4) (2026-10-02)


### Features

* **help:** name atkx skills where no atk skill handles the request ([#103](https://github.com/lamngockhuong/aiteamkit/issues/103)) ([96eebbb](https://github.com/lamngockhuong/aiteamkit/commit/96eebbbb4f937b627385ba2ba24097c07104668e))

## [0.1.3](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.2...atk-v0.1.3) (2026-10-02)


### Bug Fixes

* keep four skill descriptions within the 1024-character limit ([#98](https://github.com/lamngockhuong/aiteamkit/issues/98)) ([22b4c08](https://github.com/lamngockhuong/aiteamkit/commit/22b4c0894c68d387c4e1768b4cd1fa381ff55a90))

## [0.1.2](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.1...atk-v0.1.2) (2026-10-01)


### Features

* **plan:** read behaviour and consumers back, add --challenge and --answer ([#93](https://github.com/lamngockhuong/aiteamkit/issues/93)) ([3822017](https://github.com/lamngockhuong/aiteamkit/commit/382201743967d5a00d5b89cf946fb429b89ba5b3))

## [0.1.1](https://github.com/lamngockhuong/aiteamkit/compare/atk-v0.1.0...atk-v0.1.1) (2026-10-01)


### Bug Fixes

* move atk into plugins/atk/ and add an empty atkx beside it ([#88](https://github.com/lamngockhuong/aiteamkit/issues/88)) ([ed02384](https://github.com/lamngockhuong/aiteamkit/commit/ed02384e061b3a496ca2b220957b132b69608679))

## [0.1.0](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.21...v0.1.0) (2026-10-01)


### ⚠ BREAKING CHANGES

* **qa:** /atk:qa --run is gone, with no alias. Use /atk:qa --record <cases-path>, which does the same thing. A project override under .atk/overrides/qa.md that mentions --run needs the word changed by hand.

### Features

* **qa:** rename --run to --record, move verify into the build phase, take security out of the cycle ([#85](https://github.com/lamngockhuong/aiteamkit/issues/85)) ([58aeb52](https://github.com/lamngockhuong/aiteamkit/commit/58aeb528e394aab780b61a8c8fa3ebc52f5285da))
* **run-cases:** add atk:run-cases to execute approved cases on a deployed environment ([#87](https://github.com/lamngockhuong/aiteamkit/issues/87)) ([de8db11](https://github.com/lamngockhuong/aiteamkit/commit/de8db11fddbfd2d43497f2c20b9f9077ef8d9b01))

## [0.0.21](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.20...v0.0.21) (2026-09-30)


### Bug Fixes

* stop atk:verify migrating a diverged store, back up before a reset, and open run reports with a plain summary ([#82](https://github.com/lamngockhuong/aiteamkit/issues/82)) ([f037263](https://github.com/lamngockhuong/aiteamkit/commit/f0372633c06011e0bdd3c9ea5402e403d5df54cd))

## [0.0.20](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.19...v0.0.20) (2026-09-29)


### Bug Fixes

* close six atk:init audit gaps and let an approver approve by instruction ([#80](https://github.com/lamngockhuong/aiteamkit/issues/80)) ([f8b7355](https://github.com/lamngockhuong/aiteamkit/commit/f8b7355f9d873465e07172917a1ef7b4ca3209b3))

## [0.0.19](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.18...v0.0.19) (2026-09-29)


### Bug Fixes

* treat a mail catcher as shared and stop on a disputed BLOCKING ([#78](https://github.com/lamngockhuong/aiteamkit/issues/78)) ([867dee2](https://github.com/lamngockhuong/aiteamkit/commit/867dee281dc0617bda7b0883f5bc821f234367b3))

## [0.0.18](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.17...v0.0.18) (2026-09-28)


### Bug Fixes

* make atk:verify check the data store and clean shared stores ([#76](https://github.com/lamngockhuong/aiteamkit/issues/76)) ([ef99cf5](https://github.com/lamngockhuong/aiteamkit/commit/ef99cf524f91b47a4d6a2958b63e490683a00d29))

## [0.0.17](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.16...v0.0.17) (2026-09-25)


### Bug Fixes

* apply an override only once approved, and prove tracker access per project ([#74](https://github.com/lamngockhuong/aiteamkit/issues/74)) ([6b64f23](https://github.com/lamngockhuong/aiteamkit/commit/6b64f23e67feddf0d266b7fe596aff64634820e0))

## [0.0.16](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.15...v0.0.16) (2026-09-25)


### Bug Fixes

* close skill definition gaps found by the 2026-09-25 feedback runs ([#69](https://github.com/lamngockhuong/aiteamkit/issues/69)) ([61e1112](https://github.com/lamngockhuong/aiteamkit/commit/61e1112f4b98f2e0bb342890d0a71f1d3b217226))
* date every artifact name with YYMMDD-HHMM, ticket names included ([#71](https://github.com/lamngockhuong/aiteamkit/issues/71)) ([0b31930](https://github.com/lamngockhuong/aiteamkit/commit/0b31930cb67e5921e2a9d90cfda02696cdd252b2))
* give atk:estimate a measured basis, complexity drivers, and one sheet shape ([#72](https://github.com/lamngockhuong/aiteamkit/issues/72)) ([555f463](https://github.com/lamngockhuong/aiteamkit/commit/555f4630c3881210fd42779b25e68c6059da9a9c))

## [0.0.15](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.14...v0.0.15) (2026-09-25)


### Bug Fixes

* refuse a symlinked override, pin workflow actions, ignore .env.* ([#67](https://github.com/lamngockhuong/aiteamkit/issues/67)) ([a21e18c](https://github.com/lamngockhuong/aiteamkit/commit/a21e18cf5559c39bf2c8900ba75ab4419eb691ce))

## [0.0.14](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.13...v0.0.14) (2026-09-25)


### Features

* add atk:security, case dimensions for atk:qa, and spike and challenge modes for atk:design-doc ([#63](https://github.com/lamngockhuong/aiteamkit/issues/63)) ([358fa88](https://github.com/lamngockhuong/aiteamkit/commit/358fa88feab11a39ef99c6ade525de10a51e2edc))
* close the QA loop in atk:qa with templates, a component checklist, and update, run, bug, retest and review modes ([#66](https://github.com/lamngockhuong/aiteamkit/issues/66)) ([762f11d](https://github.com/lamngockhuong/aiteamkit/commit/762f11d341d4ceb45d1e110757c3a1391aaefd17))

## [0.0.13](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.12...v0.0.13) (2026-09-24)


### Features

* let atk:spec write a screen spec from a Figma design, and atk:intake read one ([#59](https://github.com/lamngockhuong/aiteamkit/issues/59)) ([e52c181](https://github.com/lamngockhuong/aiteamkit/commit/e52c1813c20a154897436760c9928b96a6bde95e))


### Bug Fixes

* keep every verified finding in the atk:review report ([#61](https://github.com/lamngockhuong/aiteamkit/issues/61)) ([a68102b](https://github.com/lamngockhuong/aiteamkit/commit/a68102ba661c9c7d83d5003f53741f3ef4141db7))

## [0.0.12](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.11...v0.0.12) (2026-09-24)


### Features

* add atk:help, which says which skill to run from the project's state ([#57](https://github.com/lamngockhuong/aiteamkit/issues/57)) ([1028253](https://github.com/lamngockhuong/aiteamkit/commit/1028253eb72810738fd85fb00dc8f1a98f466298))
* give atk:intake a requirement template of its own ([#55](https://github.com/lamngockhuong/aiteamkit/issues/55)) ([7396811](https://github.com/lamngockhuong/aiteamkit/commit/73968112e088be2160d1622f297633f070617702))
* let a project write its reference documents before the code ([#58](https://github.com/lamngockhuong/aiteamkit/issues/58)) ([59d6cfa](https://github.com/lamngockhuong/aiteamkit/commit/59d6cfa96be57936452c22b9ed9f710027279624))

## [0.0.11](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.10...v0.0.11) (2026-09-23)


### Features

* give atk:plan --review a report format of its own ([#54](https://github.com/lamngockhuong/aiteamkit/issues/54)) ([81c2308](https://github.com/lamngockhuong/aiteamkit/commit/81c23089be3ee797e71eeca42661ef5fbd7d31d4))
* let atk:convention write standards per technology and propose rules from published guides ([#52](https://github.com/lamngockhuong/aiteamkit/issues/52)) ([3195eb0](https://github.com/lamngockhuong/aiteamkit/commit/3195eb04ae7d13d0038365ae3402a88f0ad31127))

## [0.0.10](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.9...v0.0.10) (2026-09-23)


### Features

* make atk:review cheap by default, and hand a small review to a fresh agent ([#50](https://github.com/lamngockhuong/aiteamkit/issues/50)) ([4e28085](https://github.com/lamngockhuong/aiteamkit/commit/4e28085aac6beb3a6179bc15b38caa7ee852ac43))


### Bug Fixes

* give Codex a hook registration it can resolve ([#48](https://github.com/lamngockhuong/aiteamkit/issues/48)) ([d4d5843](https://github.com/lamngockhuong/aiteamkit/commit/d4d5843edee47e0ce8aa7381cab610c42fae38ea))

## [0.0.9](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.8...v0.0.9) (2026-09-22)


### Features

* make verification prove the CI gate, and a review state its cost ([#46](https://github.com/lamngockhuong/aiteamkit/issues/46)) ([3896e1f](https://github.com/lamngockhuong/aiteamkit/commit/3896e1f95c54f321cc266695995be9416f3168f5))


### Bug Fixes

* close six findings three skill runs reported against the kit ([#49](https://github.com/lamngockhuong/aiteamkit/issues/49)) ([2c10be8](https://github.com/lamngockhuong/aiteamkit/commit/2c10be8613cc028b1976c8d57fe9d62ad9506130))

## [0.0.8](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.7...v0.0.8) (2026-09-22)


### Features

* teach the kit that a project can span several repositories ([#45](https://github.com/lamngockhuong/aiteamkit/issues/45)) ([c7615a5](https://github.com/lamngockhuong/aiteamkit/commit/c7615a5899c977288c626452cfdbd69bb7cd85f9))


### Bug Fixes

* close two findings a skill run reported against atk:fix ([#43](https://github.com/lamngockhuong/aiteamkit/issues/43)) ([1b94732](https://github.com/lamngockhuong/aiteamkit/commit/1b947323644e1a1486e4399c130b7a9db2160754))

## [0.0.7](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.6...v0.0.7) (2026-09-22)


### Features

* give the atk:review report a shape, and count what is worth reading ([#42](https://github.com/lamngockhuong/aiteamkit/issues/42)) ([cc9a650](https://github.com/lamngockhuong/aiteamkit/commit/cc9a65018ae4276e0ec5506307c26dc123982f57))


### Bug Fixes

* give the atk:tailor feedback record a shape a reader can act on ([#40](https://github.com/lamngockhuong/aiteamkit/issues/40)) ([7125f8d](https://github.com/lamngockhuong/aiteamkit/commit/7125f8dc5d90b341a6f50d94c99b3fa55ea4ff20))

## [0.0.6](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.5...v0.0.6) (2026-09-22)


### Bug Fixes

* close three findings a skill run reported against atk:onboard ([#37](https://github.com/lamngockhuong/aiteamkit/issues/37)) ([eb75731](https://github.com/lamngockhuong/aiteamkit/commit/eb757316933f5b7bda688e8fdd546e453f1f9641))
* resolve the sprint window before atk:retro gathers anything ([#39](https://github.com/lamngockhuong/aiteamkit/issues/39)) ([e14a047](https://github.com/lamngockhuong/aiteamkit/commit/e14a04715808987ae0c6e1ec47c81bd1c907b11a))

## [0.0.5](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.4...v0.0.5) (2026-09-21)


### Features

* an exception for an untracked .atk/, and a rule for text from outside the conversation ([#35](https://github.com/lamngockhuong/aiteamkit/issues/35)) ([9a37292](https://github.com/lamngockhuong/aiteamkit/commit/9a372924fd304d64ff6a6507bd05329352964fbc))
* read a plan back against the repository, and review one somebody wrote ([#33](https://github.com/lamngockhuong/aiteamkit/issues/33)) ([c3290f0](https://github.com/lamngockhuong/aiteamkit/commit/c3290f02da13da56f99a6b957a8ce96c95c279e4))
* take feedback on a skill the kit does not ship ([#36](https://github.com/lamngockhuong/aiteamkit/issues/36)) ([e282edf](https://github.com/lamngockhuong/aiteamkit/commit/e282edfcd423eb98f70dab5ecc8cc6137fc65228))

## [0.0.4](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.3...v0.0.4) (2026-09-21)


### Features

* close four gaps atk:catchup left a run to guess ([#27](https://github.com/lamngockhuong/aiteamkit/issues/27)) ([6a754a5](https://github.com/lamngockhuong/aiteamkit/commit/6a754a51c0237073b7a889dd017a347d1f69d43b))
* write the atk:review report by default, and size the run by what it reads ([#29](https://github.com/lamngockhuong/aiteamkit/issues/29)) ([dd63c85](https://github.com/lamngockhuong/aiteamkit/commit/dd63c851acf9e4070a877a5dbed95ad8de6eb969))


### Bug Fixes

* close five silences two skill runs reported in atk:git and atk:init ([#32](https://github.com/lamngockhuong/aiteamkit/issues/32)) ([446b0ee](https://github.com/lamngockhuong/aiteamkit/commit/446b0ee87d416a21948289972827cc4086bff86a))
* close ten findings the PR 27 review left open ([#30](https://github.com/lamngockhuong/aiteamkit/issues/30)) ([7fc6a05](https://github.com/lamngockhuong/aiteamkit/commit/7fc6a05b907d6b80ae1fcb688d62135188c6ee86))

## [0.0.3](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.2...v0.0.3) (2026-09-20)


### Features

* add atk:git, one road from finished work to the repository ([#19](https://github.com/lamngockhuong/aiteamkit/issues/19)) ([d282a91](https://github.com/lamngockhuong/aiteamkit/commit/d282a919d0e80004f00cbaea5fabd96552762b8f))
* fill the project's own pull request template instead of replacing it ([#25](https://github.com/lamngockhuong/aiteamkit/issues/25)) ([81e0053](https://github.com/lamngockhuong/aiteamkit/commit/81e005361fd1f186dce1bfbbd1033ef7abc1133e))
* offer the collaboration files a project has none of, in atk:convention ([#26](https://github.com/lamngockhuong/aiteamkit/issues/26)) ([89d3fa3](https://github.com/lamngockhuong/aiteamkit/commit/89d3fa3a5b324a8afbdc3e1e4b586a55bc86cfae))


### Bug Fixes

* measure what is left to carry, and correct the summary counts ([#24](https://github.com/lamngockhuong/aiteamkit/issues/24)) ([17ad6a9](https://github.com/lamngockhuong/aiteamkit/commit/17ad6a90f6da8ed148ee8c6ea477bf758bfecbca))
* three review findings, two open questions, and the sweep's own agent ([#23](https://github.com/lamngockhuong/aiteamkit/issues/23)) ([da3a7c1](https://github.com/lamngockhuong/aiteamkit/commit/da3a7c126721ddf118de680040e6b0c7c09a740f))

## [0.0.2](https://github.com/lamngockhuong/aiteamkit/compare/v0.0.1...v0.0.2) (2026-09-20)


### Features

* a project override layer, and atk:tailor to write it ([#13](https://github.com/lamngockhuong/aiteamkit/issues/13)) ([73a33f4](https://github.com/lamngockhuong/aiteamkit/commit/73a33f45b7f4a25539c0f3dd74ac8c5f33d06215))
* add 12 delivery lifecycle skills for project teams ([215a0fa](https://github.com/lamngockhuong/aiteamkit/commit/215a0faee1d56b8880ba0efdf59b3a6ea150c2f3))
* add atk:catchup, atk:fix and atk:plan ([#3](https://github.com/lamngockhuong/aiteamkit/issues/3)) ([cf90c7f](https://github.com/lamngockhuong/aiteamkit/commit/cf90c7fa8fc32a1c3764524f48bd88b73e23cab1))
* add atk:implement ([#4](https://github.com/lamngockhuong/aiteamkit/issues/4)) ([93d782a](https://github.com/lamngockhuong/aiteamkit/commit/93d782af4bc796ddaa23720585b4e7f890d7ed64))
* add atk:spec, the reference document skill ([#10](https://github.com/lamngockhuong/aiteamkit/issues/10)) ([cddb693](https://github.com/lamngockhuong/aiteamkit/commit/cddb6933a34983809932a2f931a4019d606a9b02))
* add atk:verify and extract the shared layer table ([#5](https://github.com/lamngockhuong/aiteamkit/issues/5)) ([461ba78](https://github.com/lamngockhuong/aiteamkit/commit/461ba7897ec08bebae08baed4e1e67b9adba5799))
* add shared reference layer for skills ([57c33b3](https://github.com/lamngockhuong/aiteamkit/commit/57c33b346a188192ceb265a886ee8c7cc719b0b8))
* add the session-start profile hook and sync the kit to 18 skills ([#6](https://github.com/lamngockhuong/aiteamkit/issues/6)) ([1ea1318](https://github.com/lamngockhuong/aiteamkit/commit/1ea13186d9e43e2908239b6623ff97cb32a21a41))
* close the loop from a bad skill run back to the skill definition ([#14](https://github.com/lamngockhuong/aiteamkit/issues/14)) ([f67e5b5](https://github.com/lamngockhuong/aiteamkit/commit/f67e5b531aaca1306c16aecc47a0542d771c98be))
* draw kit flows in Mermaid and add the diagram convention ([#7](https://github.com/lamngockhuong/aiteamkit/issues/7)) ([01d91de](https://github.com/lamngockhuong/aiteamkit/commit/01d91de70fd55c620f6951c957f07273c9de9e37))
* group artifacts by persistence and document what to commit ([#11](https://github.com/lamngockhuong/aiteamkit/issues/11)) ([dcc08e9](https://github.com/lamngockhuong/aiteamkit/commit/dcc08e9cae5738ebf3790d8e4b750b6386b87433))
* make atk standalone and add atk:init ([#2](https://github.com/lamngockhuong/aiteamkit/issues/2)) ([03b6234](https://github.com/lamngockhuong/aiteamkit/commit/03b6234dea603ad727f76b206c86bb64e5d2f79a))
* resolve where a project keeps its conventions, and keep its shape ([#12](https://github.com/lamngockhuong/aiteamkit/issues/12)) ([911e983](https://github.com/lamngockhuong/aiteamkit/commit/911e983c917f02c39a11c62a50239b4cc82d29d4))
* run atk:review as rounds, replicated by the nature of the job ([#18](https://github.com/lamngockhuong/aiteamkit/issues/18)) ([268354d](https://github.com/lamngockhuong/aiteamkit/commit/268354d1ece78c801d4bd657abedb0d8af9dda73))
* scaffold atk multi-harness plugin ([5558526](https://github.com/lamngockhuong/aiteamkit/commit/5558526b63022d69a61331f4615cf7d2141b024c))
* stop atk:fix after three hypotheses, and mark phase progress in both places ([#9](https://github.com/lamngockhuong/aiteamkit/issues/9)) ([0607251](https://github.com/lamngockhuong/aiteamkit/commit/0607251643e7a1058305d6102dc897172e6468ca))
* support a solo developer without softening the approval gate ([#17](https://github.com/lamngockhuong/aiteamkit/issues/17)) ([94e98bd](https://github.com/lamngockhuong/aiteamkit/commit/94e98bdf35a0093e6a2f0c1e3a8ba3c2a2d55290))
* trigger evals for every skill, and how to measure them ([#15](https://github.com/lamngockhuong/aiteamkit/issues/15)) ([41c58d5](https://github.com/lamngockhuong/aiteamkit/commit/41c58d5968628b1b822ba9444c4c060013352c84))
* use host capabilities for the tidy step and parallel review ([#8](https://github.com/lamngockhuong/aiteamkit/issues/8)) ([93b0fac](https://github.com/lamngockhuong/aiteamkit/commit/93b0facdd18cf866d46d4f71bbea50136a3f5665))


### Bug Fixes

* define what /atk:init does against an existing profile ([#16](https://github.com/lamngockhuong/aiteamkit/issues/16)) ([f7391a6](https://github.com/lamngockhuong/aiteamkit/commit/f7391a6e6a970c5fd8f87ca5f3a514f66fd5691b))
