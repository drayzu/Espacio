# The whole iris again (about a minute and a half): sh tools/iris.sh
(node tools/iris.mjs 1/4 & node tools/iris.mjs 2/4 & wait); (node tools/iris.mjs 3/4 & node tools/iris.mjs 4/4 & wait); node tools/iris.mjs junta
