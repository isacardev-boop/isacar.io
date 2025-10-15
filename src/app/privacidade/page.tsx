import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/login" className="inline-block">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Login
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-2">Política de Privacidade</h1>
        <p className="text-muted-foreground mb-8">Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Introdução</h2>
            <p className="text-muted-foreground leading-relaxed">
              A Isacar ("nós", "nosso" ou "nos") está comprometida em proteger sua privacidade. Esta Política de Privacidade 
              explica como coletamos, usamos, divulgamos e protegemos suas informações quando você usa nossa plataforma, 
              em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Informações que Coletamos</h2>
            
            <h3 className="text-xl font-semibold mb-3 mt-4">2.1 Informações Fornecidas por Você</h3>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Dados de Cadastro:</strong> Nome, e-mail, senha (criptografada)</li>
              <li><strong>Dados de Perfil:</strong> Foto, cargo, informações profissionais</li>
              <li><strong>Conteúdo:</strong> Projetos, tarefas, comentários e arquivos que você cria</li>
              <li><strong>Comunicações:</strong> Mensagens enviadas através da plataforma</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-4">2.2 Informações Coletadas Automaticamente</h3>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Dados de Uso:</strong> Páginas visitadas, recursos utilizados, tempo de uso</li>
              <li><strong>Dados do Dispositivo:</strong> Tipo de dispositivo, sistema operacional, navegador</li>
              <li><strong>Dados de Localização:</strong> Endereço IP, fuso horário</li>
              <li><strong>Cookies:</strong> Identificadores únicos para melhorar sua experiência</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Base Legal para Processamento (LGPD)</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Processamos seus dados pessoais com base nas seguintes bases legais:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Consentimento:</strong> Quando você nos fornece permissão explícita</li>
              <li><strong>Execução de Contrato:</strong> Para fornecer os serviços que você solicitou</li>
              <li><strong>Obrigação Legal:</strong> Para cumprir requisitos legais e regulatórios</li>
              <li><strong>Legítimo Interesse:</strong> Para melhorar nossos serviços e segurança</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Como Usamos suas Informações</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Fornecer, operar e manter nossa plataforma</li>
              <li>Melhorar, personalizar e expandir nossa plataforma</li>
              <li>Entender e analisar como você usa nossa plataforma</li>
              <li>Desenvolver novos produtos, serviços e recursos</li>
              <li>Comunicar com você sobre atualizações e suporte</li>
              <li>Enviar notificações relacionadas aos seus projetos</li>
              <li>Prevenir fraudes e garantir a segurança da plataforma</li>
              <li>Cumprir obrigações legais</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Compartilhamento de Informações</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Não vendemos suas informações pessoais. Podemos compartilhar suas informações apenas nas seguintes situações:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Com sua Equipe:</strong> Informações de projetos compartilhados com membros da equipe</li>
              <li><strong>Prestadores de Serviços:</strong> Empresas que nos ajudam a operar a plataforma (hospedagem, análise)</li>
              <li><strong>Requisitos Legais:</strong> Quando exigido por lei ou para proteger direitos legais</li>
              <li><strong>Transferência de Negócios:</strong> Em caso de fusão, aquisição ou venda de ativos</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Seus Direitos (LGPD)</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              De acordo com a LGPD, você tem os seguintes direitos:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Confirmação e Acesso:</strong> Confirmar se processamos seus dados e acessá-los</li>
              <li><strong>Correção:</strong> Corrigir dados incompletos, inexatos ou desatualizados</li>
              <li><strong>Anonimização, Bloqueio ou Eliminação:</strong> Solicitar a remoção de dados desnecessários</li>
              <li><strong>Portabilidade:</strong> Receber seus dados em formato estruturado</li>
              <li><strong>Eliminação:</strong> Solicitar a exclusão de dados tratados com base no consentimento</li>
              <li><strong>Informação:</strong> Saber com quem compartilhamos seus dados</li>
              <li><strong>Revogação do Consentimento:</strong> Retirar seu consentimento a qualquer momento</li>
              <li><strong>Oposição:</strong> Opor-se ao tratamento de dados em certas situações</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Para exercer seus direitos, entre em contato conosco através do e-mail: 
              <a href="mailto:privacidade@isacar.io" className="text-primary hover:underline ml-1">privacidade@isacar.io</a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Segurança dos Dados</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Implementamos medidas técnicas e organizacionais apropriadas para proteger seus dados pessoais:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Criptografia de dados em trânsito e em repouso</li>
              <li>Controles de acesso rigorosos</li>
              <li>Monitoramento contínuo de segurança</li>
              <li>Backups regulares</li>
              <li>Treinamento de equipe em proteção de dados</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              No entanto, nenhum método de transmissão pela Internet é 100% seguro. Embora nos esforcemos para proteger 
              seus dados, não podemos garantir segurança absoluta.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Retenção de Dados</h2>
            <p className="text-muted-foreground leading-relaxed">
              Retemos seus dados pessoais apenas pelo tempo necessário para cumprir as finalidades descritas nesta política, 
              a menos que um período de retenção mais longo seja exigido ou permitido por lei. Quando seus dados não forem 
              mais necessários, serão excluídos ou anonimizados de forma segura.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Cookies e Tecnologias Similares</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Usamos cookies e tecnologias similares para:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Manter você conectado à sua conta</li>
              <li>Lembrar suas preferências</li>
              <li>Analisar o uso da plataforma</li>
              <li>Melhorar a experiência do usuário</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Você pode controlar o uso de cookies através das configurações do seu navegador.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Transferência Internacional de Dados</h2>
            <p className="text-muted-foreground leading-relaxed">
              Seus dados podem ser transferidos e mantidos em servidores localizados fora do Brasil. Ao usar nossa plataforma, 
              você consente com essa transferência. Garantimos que quaisquer transferências internacionais sejam realizadas 
              em conformidade com a LGPD e com medidas de segurança adequadas.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Privacidade de Crianças</h2>
            <p className="text-muted-foreground leading-relaxed">
              Nossa plataforma não é direcionada a menores de 18 anos. Não coletamos intencionalmente informações pessoais 
              de crianças. Se você é pai/mãe ou responsável e acredita que seu filho nos forneceu dados pessoais, entre em 
              contato conosco para que possamos tomar as medidas necessárias.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Alterações nesta Política</h2>
            <p className="text-muted-foreground leading-relaxed">
              Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você sobre quaisquer alterações 
              publicando a nova política nesta página e atualizando a data de "Última atualização". Recomendamos que você 
              revise esta política periodicamente.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Encarregado de Proteção de Dados (DPO)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Nosso Encarregado de Proteção de Dados está disponível para esclarecer dúvidas e receber comunicações sobre 
              o tratamento de dados pessoais:
            </p>
            <p className="text-muted-foreground mt-2">
              E-mail: <a href="mailto:dpo@isacar.io" className="text-primary hover:underline">dpo@isacar.io</a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. Autoridade Nacional de Proteção de Dados (ANPD)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Você tem o direito de apresentar uma reclamação à Autoridade Nacional de Proteção de Dados (ANPD) se acreditar 
              que o tratamento de seus dados pessoais viola a LGPD.
            </p>
            <p className="text-muted-foreground mt-2">
              Site da ANPD: <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.gov.br/anpd</a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">15. Contato</h2>
            <p className="text-muted-foreground leading-relaxed">
              Se você tiver dúvidas sobre esta Política de Privacidade ou sobre como tratamos seus dados pessoais, 
              entre em contato conosco:
            </p>
            <div className="mt-4 space-y-2 text-muted-foreground">
              <p>E-mail: <a href="mailto:contato@isacar.io" className="text-primary hover:underline">contato@isacar.io</a></p>
              <p>E-mail do DPO: <a href="mailto:dpo@isacar.io" className="text-primary hover:underline">dpo@isacar.io</a></p>
              <p>E-mail de Privacidade: <a href="mailto:privacidade@isacar.io" className="text-primary hover:underline">privacidade@isacar.io</a></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
