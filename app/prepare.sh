while [ -d /proc/897 ]; do sleep 3; done
head -2 export.sh | sh -e || exit 1
while [ -d /proc/906 ]; do sleep 3; done
tail -1 export.sh | sh -e || exit 1
sh smoke.sh
