# Makefile do ARA 458 Trama — CSS e design tokens em TypeScript.
# Node 22+ com type stripping nativo: sem build, sem dependências.

.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara458 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara458 demo

grafico:
	./bin/ara458 grafico > assets/grafico.svg

serve:
	./bin/ara458 serve

assets:
	python3 tools/gerar_assets.py

check: test
	./bin/ara458 grafico > /tmp/ara458-grafico-check.svg
	diff assets/grafico.svg /tmp/ara458-grafico-check.svg
	./bin/ara458 demo > /dev/null

clean:
	rm -rf node_modules dist
