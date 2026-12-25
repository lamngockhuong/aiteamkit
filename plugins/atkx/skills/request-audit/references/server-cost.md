# What a request costs the server

Loaded by `atkx:request-audit` at its step 7. The table counts requests; it says nothing about the
server's CPU. An API asked twelve times a minute that reads every row can cost more than one asked
sixty times that reads one, and the work a read sets off can cost more than the read.

1. **Look for the project's own tool**: a profiling command or endpoint in its README, its docs, its
   package scripts or its makefile. Never add one, and never install one.
2. **Show the command and ask.** It runs on the server that was measured, for about 30 seconds, while
   the page sits as it did during `idle`. On production, it is not run; its owner may run it.
3. **Read the functions of the project itself**, with what they call, not the runtime's own. Rows
   overlap: do not add them up.
4. **Join it to the table by API** only where a function in the profile is the handler of that API or
   is called by it alone.
5. **None, refused, or it failed**: write `not measured`, and say who could measure it. Never estimate
   a cost from a count.

A profile file can hold paths and arguments. Keep it in the run's directory, name functions only in the
report, and delete it when it has been read.

Figures of two environments are never multiplied or added together: a count from a test server and a
CPU figure from production describe two different things. Put them side by side, each with where it
came from.
