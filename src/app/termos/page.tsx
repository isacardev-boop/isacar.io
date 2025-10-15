import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/login" className="inline-block">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Login
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-2">Termos de Serviço</h1>
        <p className="text-muted-foreground mb-8">Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Aceitação dos Termos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Ao acessar e usar a plataforma Isacar ("Serviço"), você concorda em cumprir e estar vinculado a estes Termos de Serviço. 
              Se você não concordar com qualquer parte destes termos, não poderá acessar o Serviço.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Descrição do Serviço</h2>
            <p className="text-muted-foreground leading-relaxed">
              A Isacar é uma plataforma de gerenciamento de projetos que permite aos usuários criar, organizar e acompanhar 
              o progresso de seus projetos de forma colaborativa.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Cadastro e Conta</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Para usar nosso Serviço, você deve:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Ter pelo menos 18 anos de idade</li>
              <li>Fornecer informações verdadeiras, precisas e completas durante o registro</li>
              <li>Manter a segurança de sua senha e aceitar toda a responsabilidade por atividades em sua conta</li>
              <li>Notificar-nos imediatamente sobre qualquer uso não autorizado de sua conta</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Uso Aceitável</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Você concorda em NÃO:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Usar o Serviço para qualquer finalidade ilegal ou não autorizada</li>
              <li>Violar quaisquer leis em sua jurisdição (incluindo, mas não se limitando a, leis de direitos autorais)</li>
              <li>Transmitir vírus, worms ou qualquer código de natureza destrutiva</li>
              <li>Interferir ou interromper o Serviço ou servidores conectados ao Serviço</li>
              <li>Coletar ou armazenar dados pessoais de outros usuários sem consentimento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Propriedade Intelectual</h2>
            <p className="text-muted-foreground leading-relaxed">
              O Serviço e seu conteúdo original, recursos e funcionalidades são de propriedade exclusiva da Isacar e são 
              protegidos por leis internacionais de direitos autorais, marcas registradas, patentes, segredos comerciais e 
              outras leis de propriedade intelectual.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Conteúdo do Usuário</h2>
            <p className="text-muted-foreground leading-relaxed">
              Você retém todos os direitos sobre o conteúdo que criar, carregar ou compartilhar através do Serviço. 
              Ao compartilhar conteúdo, você nos concede uma licença mundial, não exclusiva e livre de royalties para 
              usar, reproduzir e exibir esse conteúdo em conexão com o Serviço.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Privacidade e Proteção de Dados (LGPD)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Estamos comprometidos com a proteção de seus dados pessoais em conformidade com a Lei Geral de Proteção de 
              Dados (LGPD - Lei nº 13.709/2018). Para mais informações sobre como coletamos, usamos e protegemos seus dados, 
              consulte nossa <Link href="/privacidade" className="text-primary hover:underline">Política de Privacidade</Link>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Rescisão</h2>
            <p className="text-muted-foreground leading-relaxed">
              Podemos encerrar ou suspender sua conta e acesso ao Serviço imediatamente, sem aviso prévio ou responsabilidade, 
              por qualquer motivo, incluindo, sem limitação, se você violar os Termos.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Limitação de Responsabilidade</h2>
            <p className="text-muted-foreground leading-relaxed">
              Em nenhuma circunstância a Isacar, seus diretores, funcionários, parceiros ou fornecedores serão responsáveis 
              por quaisquer danos indiretos, incidentais, especiais, consequenciais ou punitivos, incluindo, sem limitação, 
              perda de lucros, dados, uso ou outras perdas intangíveis.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Lei Aplicável</h2>
            <p className="text-muted-foreground leading-relaxed">
              Estes Termos serão regidos e interpretados de acordo com as leis do Brasil, sem considerar suas disposições 
              sobre conflitos de leis. Qualquer disputa relacionada a estes Termos será resolvida nos tribunais competentes 
              do Brasil.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Alterações nos Termos</h2>
            <p className="text-muted-foreground leading-relaxed">
              Reservamo-nos o direito de modificar ou substituir estes Termos a qualquer momento. Se uma revisão for material, 
              tentaremos fornecer um aviso de pelo menos 30 dias antes de quaisquer novos termos entrarem em vigor.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Contato</h2>
            <p className="text-muted-foreground leading-relaxed">
              Se você tiver alguma dúvida sobre estes Termos, entre em contato conosco em:
            </p>
            <p className="text-muted-foreground mt-2">
              E-mail: <a href="mailto:contato@isacar.io" className="text-primary hover:underline">contato@isacar.io</a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
